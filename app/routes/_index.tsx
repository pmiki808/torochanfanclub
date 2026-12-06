import { env } from "cloudflare:workers";
import { data, redirect } from "react-router";

import type { Route } from "./+types/_index";
import { commitSession, sessionForm } from "../sessions";
import { CenteredPage } from "../components/centered-page";
import { PasswordForm } from "../components/password-form";

export const loader = async ({ request }: Route.LoaderArgs) => {
    const session = await sessionForm(request);
    if (session.get("authed")) 
        throw redirect('/welcome');
    return null;
};

export const action = async ({ request }: Route.ActionArgs) => {
    const formData = await request.formData();
    if (formData.get("password") !== env.APP_PASSWORD) {
        return data ({ error: "Wrong password!"}, { status: 401 });
    }

    const session = await sessionForm(request);
    session.set("authed", true);
    return redirect("/welcome", {
        headers: { "Set-Cookie": await commitSession(session) },
    });
};

const Login = ({ actionData }: Route.ComponentProps) => {
    return (
        <CenteredPage>
            <PasswordForm placeholder="Password" submitLabel="Enter" error={actionData?.error} />
        </CenteredPage>
    );
};

export default Login;