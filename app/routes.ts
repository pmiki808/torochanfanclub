import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
    index("routes/_index.tsx"),
    route("welcome", "routes/welcome.tsx"),
    route("admin", "routes/admin.tsx")
] satisfies RouteConfig;