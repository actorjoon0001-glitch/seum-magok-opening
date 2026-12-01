import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase";
import { validateBuilder, validateOwner, type BuilderLead, type OwnerLead } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "잘못된 요청입니다." }, { status: 400 });
  }

  // 스팸 봇 방지용 숨김 필드. 사람은 비워 둡니다.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const type = body.type;
  if (type !== "owner" && type !== "builder") {
    return NextResponse.json({ ok: false, message: "신청 유형이 올바르지 않습니다." }, { status: 400 });
  }

  const result = type === "owner" ? validateOwner(body) : validateBuilder(body);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, message: "입력 내용을 확인해 주세요.", errors: result.errors },
      { status: 422 },
    );
  }

  try {
    // anon 은 select 권한이 없으므로 .select() 를 붙이지 않습니다.
    const sb = getSupabase();
    const { error } =
      type === "owner"
        ? await sb.from("owner_leads").insert(result.data as OwnerLead)
        : await sb.from("builder_leads").insert(result.data as BuilderLead);
    if (error) throw error;
  } catch (err) {
    console.error("[leads] insert failed", err);
    return NextResponse.json(
      { ok: false, message: "일시적인 오류로 저장하지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
