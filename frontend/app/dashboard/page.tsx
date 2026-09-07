import { auth } from "@/auth";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

export default async function Dashboard() {
    const session = await auth();
    console.log(session);
    if (!session?.user) {
        redirect("/login");
    }

    return (
        <main className="min-h-screen bg-[#2C221C] text-white">
            <div className="flex items-center justify-between p-8">
                <div>
                    <h1 className="text-4xl font-medium">
                        Welcome, {session.user.name}
                    </h1>

                    <p className="mt-2 text-white/60">
                        Your kitchen starts here.
                    </p>
                </div>

                <SignOutButton />
            </div>
        </main>
    );
}