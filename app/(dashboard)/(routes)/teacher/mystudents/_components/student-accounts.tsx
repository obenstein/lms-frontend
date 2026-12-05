"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Check, Copy, KeyRound, Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** Shows a new password once, with a copy button and what to tell the student. */
const PasswordReveal = ({
  email,
  username,
  password,
}: {
  email: string;
  username?: string | null;
  password: string;
}) => {
  const [copied, setCopied] = useState(false);
  const loginText = [
    "Roboautomators login",
    username ? `Username: ${username}` : `Email: ${email}`,
    `Password: ${password}`,
    "Please change your password after you log in (profile menu > Manage account > Security).",
  ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(loginText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the text and copy it instead.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-slate-50 p-4">
        {username && (
          <>
            <p className="text-sm text-muted-foreground">Username (use this to log in)</p>
            <p className="font-mono text-xl font-semibold">{username}</p>
          </>
        )}
        <p className={username ? "mt-3 text-sm text-muted-foreground" : "text-sm text-muted-foreground"}>Email</p>
        <p className="font-medium break-all">{email}</p>
        <p className="mt-3 text-sm text-muted-foreground">Password</p>
        <p className="font-mono text-2xl tracking-wider select-all">{password}</p>
      </div>
      <Button type="button" variant="outline" onClick={copy} className="w-full">
        {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
        {copied ? "Copied" : "Copy login details"}
      </Button>
      <p className="text-sm text-muted-foreground">
        This password is shown only now. Give it to the student (or their parent), and ask them to
        change it after their first login.
      </p>
    </div>
  );
};

export const AddStudentButton = ({ onCreated }: { onCreated: () => void }) => {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<{ email: string; username: string; password: string } | null>(null);

  const reset = () => {
    setEmail("");
    setUsername("");
    setFirstName("");
    setLastName("");
    setCreated(null);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axios.post("/api/teacher/students", { email, username, firstName, lastName });
      setCreated({ email: res.data.email, username: res.data.username, password: res.data.password });
      onCreated();
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : undefined;
      toast.error(message || "Could not create the account");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <Button onClick={() => setOpen(true)}>
        <UserPlus className="mr-2 h-4 w-4" />
        Add student
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{created ? "Account created" : "Add a student"}</DialogTitle>
          <DialogDescription>
            {created
              ? "Share these login details with the student."
              : "Creates their login with a generated password. Then give them access to a course from the student's menu."}
          </DialogDescription>
        </DialogHeader>

        {created ? (
          <>
            <PasswordReveal email={created.email} username={created.username} password={created.password} />
            <DialogFooter>
              <Button onClick={() => setOpen(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="student-username">Username</Label>
              <Input
                id="student-username"
                required
                autoComplete="off"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ""))}
                placeholder="e.g. hassan_k"
                minLength={4}
                maxLength={64}
                pattern="[a-z0-9_\-]{4,64}"
                title="4 to 64 characters: lowercase letters, numbers, _ or -"
              />
              <p className="text-xs text-muted-foreground">
                The student logs in with this. 4 or more characters: lowercase letters, numbers, _ or -.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="student-email">Email</Label>
              <Input
                id="student-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="student-first">First name</Label>
                <Input id="student-first" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="student-last">Last name</Label>
                <Input id="student-last" value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={saving || !email || username.length < 4}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create account
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

/** Menu action: generate a new password for a student and show it once. */
export const ResetPasswordDialog = ({
  student,
  open,
  onOpenChange,
}: {
  student: { id: string; email: string; username?: string | null; name: string } | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState<string | null>(null);

  const resetPassword = async () => {
    if (!student) return;
    setSaving(true);
    try {
      const res = await axios.post(`/api/teacher/students/${student.id}/password`);
      setPassword(res.data.password);
    } catch {
      toast.error("Could not reset the password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setPassword(null);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{password ? "New password" : "Reset password"}</DialogTitle>
          <DialogDescription>
            {password
              ? "Share the new login details with the student."
              : `Make a new password for ${student?.name ?? "this student"}. Their old password stops working and they are signed out.`}
          </DialogDescription>
        </DialogHeader>
        {password && student ? (
          <>
            <PasswordReveal email={student.email} username={student.username} password={password} />
            <DialogFooter>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </>
        ) : (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={resetPassword} disabled={saving}>
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
              Reset password
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
