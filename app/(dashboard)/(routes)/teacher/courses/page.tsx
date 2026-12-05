import { DataTable } from "./_components/data-table";
import { columns } from "./_components/columns";
import { requireTeacherPage } from "@/lib/auth-guards";
import { redirect } from "next/navigation";
import { getAllCourses } from "@/lib/queries";



const CoursesPage = async () => {


    const userId = await requireTeacherPage();
    if(!userId){
        return redirect("/")
    }

    const courses = await getAllCourses();

    return ( 
        <div className="p-6">
           <div className="mb-2">
             <h1 className="text-2xl font-bold text-slate-800">Courses</h1>
             <p className="mt-1 text-sm text-slate-600">
               Create and edit your courses, and publish them when they are ready for students.
             </p>
           </div>
           <DataTable columns={columns} data={courses} />
        </div>
     );
}
 
export default CoursesPage;