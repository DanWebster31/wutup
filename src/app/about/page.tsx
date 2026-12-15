import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";

// DRAFT wording — Dan to rewrite in his own words.

export const metadata: Metadata = {
  title: "About",
  description: "WutUp? is a cheeky unisex streetwear and sticker brand built on one idea: say hi first.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <InfoPage title="About WutUp?" intro="One question, asked by a waving, winking hand. That's the whole brand.">
      <p>
        WutUp? started with a doodle: a hand mid-wave, one eye winking, asking the only question that matters when you run into
        someone. It turned into stickers, then tees, then a whole crew of characters who can&apos;t stop saying hi.
      </p>
      <h2>Say hi first</h2>
      <p>
        Everything we make is a small excuse to start a conversation. Wear it to the coffee line, stick it on your laptop, slap it
        on a water bottle. Somebody&apos;s going to ask <strong>&ldquo;wutup?&rdquo;</strong> back.
      </p>
      <h2>The crew</h2>
      <p>
        The hand has company: a dog, an octopus, two mugs, two beers, a phone and a bird. Each one says WutUp? in their own way.{" "}
        <Link href="/characters">Meet them all</Link>.
      </p>
      <h2>How it&apos;s made</h2>
      <p>
        Every piece is printed to order by our production partner, Fourthwall, so nothing sits in a warehouse and nothing gets
        thrown away unsold. Unisex sizes, soft blanks, bold prints. Details are on the <Link href="/shipping-returns">Shipping &amp; Returns</Link> page.
      </p>
      <p>
        <Link href="/shop">Shop the drop</Link> or <Link href="/contact">say hi</Link>.
      </p>
    </InfoPage>
  );
}
