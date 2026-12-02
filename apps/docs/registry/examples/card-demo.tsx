import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CardDemo() {
  return (
    <Card style={{ width: "100%", maxWidth: 384 }}>
      <CardHeader>
        <CardTitle>Project aanmaken</CardTitle>
        <CardDescription>Start een nieuw project in één klik.</CardDescription>
      </CardHeader>
      <CardContent style={{ display: "grid", gap: 8 }}>
        <Label htmlFor="card-name">Naam</Label>
        <Input id="card-name" placeholder="Mijn project" />
      </CardContent>
      <CardFooter style={{ justifyContent: "flex-end", gap: 8 }}>
        <Button variant="outline">Annuleren</Button>
        <Button>Aanmaken</Button>
      </CardFooter>
    </Card>
  );
}
