import { Button } from "@/components/ui/button";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { signIn } from "next-auth/react";
import { FaGoogle, FaTwitter } from "react-icons/fa6";



export default function Social() {
    const onClick = (provider: "google" | "twitter") => {
        signIn(provider, {
          callbackUrl: DEFAULT_LOGIN_REDIRECT
        });
      }
  return (
    <div className="grid grid-cols-2 gap-6">
      <Button variant="outline" onClick={() => onClick("google")}>
        <FaGoogle className="mr-2 w-5 h-5" />
        Google
      </Button>
      <Button variant="outline" onClick={() => onClick("twitter")}>
        <FaTwitter className="mr-2 w-5 h-5" />
        Twitter
      </Button>
    </div>
  );
}
