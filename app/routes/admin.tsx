import { env } from "cloudflare:workers";
import { Form, data, redirect } from "react-router";

import type { Route } from "./+types/admin";
import { commitSession, sessionForm } from "../sessions";

import type { Photo } from '../types'
import { CenteredPage } from "~/components/centered-page";
import { PasswordForm } from "~/components/password-form";

export const loader = async ({ request }:Route.LoaderArgs) => {
    const session = await sessionForm(request);
    if (!session.get("admin")) {
        return {
            showLogin: true as const
        };
    }

    const { results } = await env.tcfc_db.prepare(
        "SELECT id, url, alt_text, r2_key FROM photos ORDER BY id DESC",
    ).all<Photo>();

    return {
        showLogin: false as const,
        photos: results
    };
};

export const action = async ({ request }:Route.ActionArgs) => {
    const formData = await request.formData();
    const intent = formData.get("intent");
    const session = await sessionForm(request);

    if (intent === "login") {
        if (formData.get("password") !== env.ADMIN_PASSWORD) {
            return data ({
                error: "Wrong adming password"
            }, {
                status: 401
            });
        }
        session.set("admin", true);
        return redirect("/admin", {
            headers: {
                "Set-Cookie": await commitSession(session)
            },
        });
    }

    if (intent === "upload") {
        const file = formData.get("photo");
        if (!(file instanceof File) || file.size === 0 || !file.type.startsWith("image/")) {
            return data ({ error: "Choose an image file" }, { status: 400 });
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const key = `photos/${Date.now()}-${safeName}`;

        await env.tcfc_photos.put(key, file, {
            httpMetadata: {
                contentType: file.type,
                cacheControl: "public, max-age=31536000, immutable",
            },
        });

        const altText = formData.get("alt_text");
        await env.tcfc_db.prepare("INSERT INTO photos (url, alt_text, r2_key) VALUES (?, ?, ?)")
            .bind(`${env.R2_PUBLIC_URL}/${key}`, typeof altText === "string" ? altText : null, key)
            .run();

        return { error: null }
    }

    if (intent === "delete") {
        const id = Number(formData.get("id"));
        const photo = await env.tcfc_db.prepare("SELECT r2_key FROM photos WHERE id = ?")
            .bind(id)
            .first<Pick<Photo, "r2_key">>();

        if (!photo) return { error: null }

        if (photo.r2_key) await env.tcfc_photos.delete(photo.r2_key);
        await env.tcfc_db.prepare("DELETE FROM photos WHERE id =?").bind(id).run();
        return { error: null };
    }

    throw data("Unknown intent", { status: 400 });
}

const Admin = ({ loaderData, actionData }: Route.ComponentProps) => {
    const error = actionData && "error" in actionData ? actionData.error : null;

    if(loaderData.showLogin) {
        return (
            <CenteredPage>
                <PasswordForm placeholder="Admin password" submitLabel="Login in" error={error} intent="login" />
            </CenteredPage>
        );
    }

    return (
        <main className="p-6 flex flex-col gap-6">
            <Form method="post" encType="multipart/form-data" className="flex gap-2 items-center">
                <input type="hidden" name="intent" value="upload" />
                <input type="file" name="photo" accept="image/*" required />
                <input type="text" name="alt_text" placeholder="Alt text" className="border rounded px-2 py-1" />
                <button type="submit" className="bg-black text-white rounded px-3 py-1">
                    Upload
                </button>
                {error && <p className="text-red-600">{error}</p>}
            </Form>

            <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {loaderData.photos.map((photo) => (
                    <li key={photo.id} className="flex flex-col gap-1">
                        <img src={photo.url} alt={photo.alt_text ?? ""} className="aspect-video object-cover" />
                        <Form method="post">
                            <input type="hidden" name="intent" value="delete" />
                            <input type="hidden" name="id" value={photo.id} />
                            <button type="submit" className="text-red-600 text-sm">
                                Delete
                            </button>
                        </Form>
                    </li>
                ))}
            </ul>
        </main>
    );
}

export default Admin;