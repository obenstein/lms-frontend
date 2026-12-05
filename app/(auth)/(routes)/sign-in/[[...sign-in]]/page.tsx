import { SignIn } from "@clerk/nextjs";
import { authAppearance } from "../../../_components/clerk-appearance";

const SignInPage = () => {
  return <SignIn appearance={authAppearance} />;
};

export default SignInPage;
