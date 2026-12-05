import { SignUp } from "@clerk/nextjs";
import { authAppearance } from "../../../_components/clerk-appearance";

const SignUpPage = () => {
  return <SignUp appearance={authAppearance} />;
};

export default SignUpPage;
