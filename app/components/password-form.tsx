import { Form } from "react-router";

type PasswordFormProp = {
    placeholder: string;
    submitLabel: string;
    error?: string | null;
    intent?: string;
}

export const PasswordForm = ({ placeholder, submitLabel, error, intent }: PasswordFormProp) => (
    <Form method="post" className="flex flex-col gap-2 w-64">
        {intent && <input type="hidden" name="intent" value={intent} />}
        <input
            type="password"
            name="password"
            placeholder={placeholder}
            required
            autoFocus
            className="border rounded px-3 py-2"
        />
        <button type="submit" className="bg-black text-white rounded px-3 py-2">
            {submitLabel}
        </button>
        {error && <p className="text-red-600">{error}</p>}
    </Form>
);