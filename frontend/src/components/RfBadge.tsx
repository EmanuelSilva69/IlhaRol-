/**
 * Bloco de requisitos do protótipo (TELA/RF/US).
 *
 * A identidade Cordel não expõe requisitos na interface. O componente é
 * mantido apenas para não quebrar as telas que ainda o importam; os
 * requisitos seguem documentados no README e no OpenSpec.
 */
export function RfBadge(_props: {
  screenNumber: string;
  screenTitle: string;
  rfs: string[];
  rnfs?: string[];
  userStories?: string[];
  description: string;
}) {
  return null;
}

export default RfBadge;
