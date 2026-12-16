import { NextResponse } from "next/server";

/* Coolify / Docker saglik kontrolu icin.
   Kasitli olarak Shopify'a istek ATMAZ: Shopify bir an yanit vermedi diye
   kabin saglıksiz sayilip yeniden baslatilmasin. Sadece "Node ayakta ve
   istek alabiliyor" der. */
export const dynamic = "force-dynamic";
export const revalidate = 0;

export function GET() {
  return NextResponse.json({ status: "ok", uptime: process.uptime() });
}
