import { SignIn } from "@clerk/nextjs";
import { authAppearance } from "../../../_components/clerk-appearance";

// No "Don't have an account? Sign up" link: accounts are created by teachers.
const signInAppearance = {
  ...authAppearance,
  elements: { ...authAppearance.elements, footerAction: "hidden" },
};

const SignInPage = () => {
  return <SignIn appearance={signInAppearance} withSignUp={false} />;
};

export default SignInPage;
