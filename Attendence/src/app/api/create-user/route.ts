import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

// Use service role key to create users without affecting the current session
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { email, password, name, role, student_id, department_id } = body;

        if (!email || !password || !name || !role) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // 1. Create user using admin API (does NOT affect current session)
        const { data: authData, error: authError } =
            await supabaseAdmin.auth.admin.createUser({
                email,
                password,
                email_confirm: true,
                user_metadata: { name, role, student_id },
            });

        if (authError) {
            return NextResponse.json({ error: authError.message }, { status: 400 });
        }

        // 2. Update profile with extra fields (department_id, student_id)
        if (authData.user) {
            const updateData: Record<string, unknown> = {};
            if (department_id) updateData.department_id = department_id;
            if (student_id) updateData.student_id = student_id;

            if (Object.keys(updateData).length > 0) {
                await supabaseAdmin
                    .from("profiles")
                    .update(updateData)
                    .eq("id", authData.user.id);
            }
        }

        return NextResponse.json({ user: authData.user }, { status: 200 });
    } catch (err) {
        console.error("Create user error:", err);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
