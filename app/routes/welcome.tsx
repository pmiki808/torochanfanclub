import { env } from "cloudflare:workers";
import { redirect } from "react-router";

import type { Route } from "./+types/welcome";
import { sessionForm } from "../sessions";
import { CenteredPage } from "~/components/centered-page";
import type { Photo } from '../types'

export const loader = async ({ request }:Route.LoaderArgs) => {
    const session = await sessionForm(request);
    if (!session.get("authed")) throw redirect("/");

    const photo = await env.tcfc_db.prepare(
        "SELECT id, url, alt_text FROM photos ORDER BY RANDOM() LIMIT 1",
    ).first<Pick<Photo, "id" | "url" | "alt_text">>();

    return { photo };
};

const Welcome = ({ loaderData }:Route.ComponentProps) => {
    const { photo } = loaderData;
    if (!photo) {
        return <CenteredPage>No photos of toro-chan yet...</CenteredPage>
    }
    return (
        <main className="h-screen w-screen bg-black">
            <img
                src={photo.url}
                alt={photo.alt_text ?? ""}
                className="h-full w-full object-contain"
            />
        </main>
    );
}

export default Welcome;