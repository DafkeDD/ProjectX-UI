import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { components } from "@/lib/registry";

export default function Home() {
  return (
    <main className="mx-auto grid max-w-7xl gap-16 px-4 py-16 md:px-6 md:py-24">
      <section className="grid max-w-3xl gap-6">
        <Badge variant="secondary">v0.1 · {components.length} componenten</Badge>
        <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
          De componentenbibliotheek van ProjectX.
        </h1>
        <p className="text-lg text-muted-foreground text-pretty">
          Toegankelijke componenten die je in je eigen project kopieert en aanpast. Voor React en Next.js, of als
          gewone HTML. Met Tailwind CSS of plain CSS. Eén set kleurtokens voor licht en donker thema.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/docs/installation">
              Aan de slag <ArrowRightIcon />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/docs/components/button">Bekijk componenten</Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-6">
        <h2 className="text-xl font-semibold tracking-tight">Componenten</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {components.map((c) => (
            <Link key={c.name} href={`/docs/components/${c.name}`} className="group rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <Card className="h-full gap-2 transition-colors group-hover:border-primary/40 group-hover:bg-accent/40">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {c.title}
                    <span className="text-xs font-normal text-muted-foreground">{c.category}</span>
                  </CardTitle>
                  <CardDescription>{c.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
