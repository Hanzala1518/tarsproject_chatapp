import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { Webhook } from "svix";

const http = httpRouter();

http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;
    if (!webhookSecret) throw new Error("CLERK_WEBHOOK_SECRET not set");

    const svixId = request.headers.get("svix-id");
    const svixTimestamp = request.headers.get("svix-timestamp");
    const svixSignature = request.headers.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      return new Response("Missing svix headers", { status: 400 });
    }

    const body = await request.text();
    const wh = new Webhook(webhookSecret);

    let evt: {
      type: string;
      data: {
        id: string;
        first_name: string | null;
        last_name: string | null;
        email_addresses: { email_address: string }[];
        image_url: string | null;
      };
    };

    try {
      evt = wh.verify(body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as typeof evt;
    } catch {
      return new Response("Invalid webhook signature", { status: 400 });
    }

    if (evt.type === "user.created" || evt.type === "user.updated") {
      const { id, first_name, last_name, email_addresses, image_url } =
        evt.data;
      await ctx.runMutation(internal.users.upsertFromClerk, {
        clerkId: id,
        name: `${first_name ?? ""} ${last_name ?? ""}`.trim() || "User",
        email: email_addresses[0]?.email_address ?? "",
        imageUrl: image_url ?? "",
      });
    }

    return new Response(null, { status: 200 });
  }),
});

export default http;
