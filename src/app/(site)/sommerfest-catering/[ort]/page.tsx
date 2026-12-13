import { occasionTownRoute } from "@/lib/occasion-town-route";

const route = occasionTownRoute("sommerfest-catering");
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
