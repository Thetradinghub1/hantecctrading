import ResetPasswordScreen from "@/screens/auth/ResetPasswordScreen";

type PageProps = {
  searchParams: Promise<{
    [key: string]: string | string[] | undefined;
  }>;
};

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams;
  const tokenParam = params.token;
  const token = Array.isArray(tokenParam) ? (tokenParam[0] ?? "") : (tokenParam ?? "");

  return <ResetPasswordScreen token={token} />;
}
