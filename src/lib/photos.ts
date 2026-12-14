import type { StaticImageData } from "next/image";
import blaetterteig from "@/assets/photos/blaetterteig-pastetchen-kraeutercreme.webp";
import calamari from "@/assets/photos/frittierte-calamari-und-sardellen.webp";
import abendgesellschaft from "@/assets/photos/abendgesellschaft-festsaal-kerzenlicht.webp";
import dessert from "@/assets/photos/dessert-im-glas-mit-physalis.webp";
import festsaal from "@/assets/photos/festsaal-eingedeckt-am-wasser.webp";
import festtafel from "@/assets/photos/festtafel-sonnenblumen-kerzen.webp";
import baellchen from "@/assets/photos/fingerfood-baellchen-am-spiess.webp";
import fingerfoodBuffet from "@/assets/photos/fingerfood-buffet-herbstlich-dekoriert.webp";
import geburtstag from "@/assets/photos/geburtstagstafel-30-rot-dekoriert.webp";
import garnelen from "@/assets/photos/gegrillte-garnelen-buffet.webp";
import lachstatar from "@/assets/photos/lachstatar-avocado-im-glas.webp";
import buffet from "@/assets/photos/mediterranes-buffet-garnelen-calamari.webp";
import miniBurgerBunt from "@/assets/photos/mini-burger-bunte-buns-fingerfood.webp";
import miniBurgerCaprese from "@/assets/photos/mini-burger-caprese-und-gemuese.webp";
import roastbeef from "@/assets/photos/roastbeef-toertchen-parmesan.webp";
import vitello from "@/assets/photos/vitello-tonnato-buffet.webp";

export type Photo = { src: StaticImageData; alt: string; position?: string };

const catalog = <K extends string>(photos: Record<K, Photo>) => photos;

/** Photos supplied by the owner. Alt texts describe only what is visible in the picture. */
export const PHOTOS = catalog({
  miniBurgerBunt: { src: miniBurgerBunt, alt: "Mini-Burger mit bunten Brötchen, Mozzarella, Tomate, Pesto und Roastbeef auf Schieferplatte" },
  lachstatar: { src: lachstatar, alt: "Lachstatar mit Avocadocreme und Lachskaviar im Glas, garniert mit Erbsensprossen und Chip" },
  roastbeef: { src: roastbeef, alt: "Kleine Törtchen mit rosa Roastbeef, Avocado, Parmesan und Kresse" },
  calamari: { src: calamari, alt: "Platte mit frittierten Calamari-Ringen und Sardellen, Zitrone und Ananas" },
  blaetterteig: { src: blaetterteig, alt: "Blätterteig-Pastetchen mit Kräutercreme und Kresse auf Bananenblatt" },
  miniBurgerCaprese: { src: miniBurgerCaprese, alt: "Mini-Burger mit Tomate, Mozzarella und Pesto sowie mit gegrilltem Gemüse am Spieß" },
  baellchen: { src: baellchen, alt: "Knusprig panierte Bällchen am Bambusspieß mit Sprossen, Physalis und essbaren Blüten" },
  vitello: { src: vitello, alt: "Vitello tonnato mit Kapern und Sardellen auf dem Buffet, daneben Garnelen und Caprese" },
  garnelen: { src: garnelen, alt: "Gegrillte Garnelen mit Kräutern auf Rucola, angerichtet als Buffetplatte" },
  festsaal: { src: festsaal, alt: "Festlich eingedeckter Saal mit langen Tafeln, Kerzenleuchtern und Stehtischen vor großen Fenstern am Wasser" },
  fingerfoodBuffet: { src: fingerfoodBuffet, alt: "Fingerfood-Buffet in Gläsern und auf Platten, dekoriert mit roten und orangen Blumen" },
  abendgesellschaft: { src: abendgesellschaft, alt: "Gäste bei einer Abendfeier an eingedeckten Tafeln mit Kerzen und Sonnenblumen" },
  geburtstag: { src: geburtstag, alt: "Lange Geburtstagstafel in Rot mit Rosen, Kerzenleuchtern und Ballons zum 30. Geburtstag", position: "50% 85%" },
  dessert: { src: dessert, alt: "Dessert im Glas mit Fruchtspiegel und Physalis" },
  festtafel: { src: festtafel, alt: "Eingedeckte Festtafel mit Sonnenblumen, Olivenzweigen und Kerzenleuchter" },
  buffet: { src: buffet, alt: "Mediterranes Buffet mit gegrillten Garnelen und Calamari, dekoriert mit Obst, Knoblauch und Pasta" },
});

/** Branded 1200×630 share/preview image for a photo (pre-rendered into public/og, see marketing/og-source). */
export function ogImage(photo: Photo): { url: string; alt: string } {
  const key = (Object.keys(PHOTOS) as (keyof typeof PHOTOS)[]).find((k) => PHOTOS[k] === photo) ?? "buffet";
  return { url: `/og/${key}.jpg`, alt: PHOTOS[key].alt };
}

export const FOOD_GALLERY: Photo[] = [
  PHOTOS.buffet,
  PHOTOS.lachstatar,
  PHOTOS.roastbeef,
  PHOTOS.vitello,
  PHOTOS.blaetterteig,
  PHOTOS.calamari,
  PHOTOS.garnelen,
  PHOTOS.baellchen,
  PHOTOS.dessert,
];

export const ROOM_GALLERY: Photo[] = [PHOTOS.festsaal, PHOTOS.abendgesellschaft, PHOTOS.festtafel, PHOTOS.geburtstag, PHOTOS.fingerfoodBuffet];
