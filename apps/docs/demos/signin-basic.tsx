"use client";
import { SignInCard } from "@projectx/ui";

const wacht = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export default function Demo() {
  return (
    <SignInCard
      brand="Dafke NV"
      edition="Nr. 08"
      onSignIn={() => wacht(900)}
      onSignUp={() => wacht(900)}
      onResetPassword={() => wacht(700)}
    />
  );
}
