import { redirect } from "next/navigation";

// Public sign-up is off: teachers create student accounts from the Students
// page. Old links to /sign-up land on sign-in instead.
const SignUpPage = () => {
  redirect("/sign-in");
};

export default SignUpPage;
