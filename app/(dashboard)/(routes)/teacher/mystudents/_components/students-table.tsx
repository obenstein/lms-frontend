"use client";

import { useCallback, useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import { Loader2, MoreHorizontal, Calendar, Shield, FileText, Search, Users, KeyRound } from "lucide-react";
import { AddStudentButton, ResetPasswordDialog } from "./student-accounts";
import Link from "next/link";

interface Student {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  username?: string | null;
  progress: { courseId: string; title: string; completed: number; total: number }[];
}

const StudentProgressCell = ({ progress }: { progress: Student["progress"] }) => {
  if (!progress?.length) {
    return <span className="text-sm text-muted-foreground">No courses yet</span>;
  }
  return (
    <div className="flex min-w-[180px] flex-col gap-2">
      {progress.map((course) => {
        const percent = course.total > 0 ? Math.round((course.completed / course.total) * 100) : 0;
        return (
          <div key={course.courseId}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium text-slate-700" title={course.title}>
                {course.title}
              </span>
              <span className="shrink-0 text-muted-foreground">
                {course.completed} / {course.total} videos
              </span>
            </div>
            <div
              className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${course.title}: ${percent}% watched`}
            >
              <div
                className={percent === 100 ? "h-full bg-emerald-500" : "h-full bg-sky-600"}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const StudentsTable = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [resetFor, setResetFor] = useState<Student | null>(null);

  const fetchStudents = useCallback(async () => {
    try {
      const res = await axios.get("/api/teacher/mystudents");
      setStudents(res.data);
    } catch (error) {
      console.error("Failed to fetch students", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  // Filter students based on search term
  const filteredStudents = useMemo(() => {
    if (!searchTerm) return students;
    
    return students.filter((student) =>
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.username && student.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (student.firstName && student.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (student.lastName && student.lastName.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [students, searchTerm]);

  const getDisplayName = (student: Student) => {
    if (student.firstName || student.lastName) {
      return `${student.firstName || ""} ${student.lastName || ""}`.trim();
    }
    return student.email.split("@")[0]; // Use email prefix if no name
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="border-none shadow-lg">
      <CardHeader className="space-y-4 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            <CardTitle className="text-2xl font-bold">My Students</CardTitle>
            <Badge variant="secondary" className="ml-2">
              {filteredStudents.length}
            </Badge>
          </div>
          <AddStudentButton onCreated={fetchStudents} />
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search students by name, username or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 max-w-md"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="font-semibold">Name</TableHead>
                <TableHead className="font-semibold">Email</TableHead>
                <TableHead className="font-semibold">Progress</TableHead>
                <TableHead className="w-[80px] text-center font-semibold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <TableRow 
                    key={student.id}
                    className="transition-colors hover:bg-muted/50"
                  >
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary">
                            {getDisplayName(student).charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span>{getDisplayName(student)}</span>
                          {student.username && (
                            <span className="font-mono text-xs text-muted-foreground">@{student.username}</span>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {student.email}
                    </TableCell>
                    <TableCell>
                      <StudentProgressCell progress={student.progress} />
                    </TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 w-8 p-0 hover:bg-primary/10"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                          <DropdownMenuItem asChild>
                            <Link 
                              href={`/teacher/mystudents/${student.id}/livesession`} 
                              className="flex items-center cursor-pointer"
                            >
                              <Calendar className="mr-2 h-4 w-4 text-blue-600" />
                              <span>Schedule Live Session</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link 
                              href={`/teacher/mystudents/${student.id}/studentcourses`} 
                              className="flex items-center cursor-pointer"
                            >
                              <Shield className="mr-2 h-4 w-4 text-green-600" />
                              <span>Manage Course Access</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link 
                              href={`/teacher/mystudents/${student.id}/submissions`} 
                              className="flex items-center cursor-pointer"
                            >
                              <FileText className="mr-2 h-4 w-4 text-purple-600" />
                              <span>View Submissions</span>
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => setResetFor(student)}
                            className="flex items-center cursor-pointer"
                          >
                            <KeyRound className="mr-2 h-4 w-4 text-amber-600" />
                            <span>Reset Password</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="h-12 w-12 text-muted-foreground/50" />
                      <p className="text-muted-foreground font-medium">
                        {searchTerm ? "No students found matching your search." : "No students found."}
                      </p>
                      {searchTerm && (
                        <p className="text-sm text-muted-foreground">
                          Try adjusting your search terms
                        </p>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
      <ResetPasswordDialog
        student={resetFor && { id: resetFor.id, email: resetFor.email, username: resetFor.username, name: getDisplayName(resetFor) }}
        open={resetFor !== null}
        onOpenChange={(open) => !open && setResetFor(null)}
      />
    </Card>
  );
};