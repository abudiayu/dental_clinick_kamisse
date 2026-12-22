import GeneralDentistry from './GeneralDentistry'
import TeethCleaning from './TeethCleaning'
import TeethWhitening from './TeethWhitening'
import DentalImplants from './DentalImplants'
import BracesOrthodontics from './BracesOrthodontics'
import RootCanal from './RootCanal'
import CrownsBridges from './CrownsBridges'
import CosmeticDentistry from './CosmeticDentistry'
import ChildrenDentistry from './ChildrenDentistry'
import ToothExtraction from './ToothExtraction'
import GumTreatment from './GumTreatment'
import EmergencyCare from './EmergencyCare'

export const serviceRoutes = [
  { path: '/services/general', Page: GeneralDentistry },
  { path: '/services/cleaning', Page: TeethCleaning },
  { path: '/services/whitening', Page: TeethWhitening },
  { path: '/services/implants', Page: DentalImplants },
  { path: '/services/orthodontics', Page: BracesOrthodontics },
  { path: '/services/root-canal', Page: RootCanal },
  { path: '/services/crowns', Page: CrownsBridges },
  { path: '/services/cosmetic', Page: CosmeticDentistry },
  { path: '/services/children', Page: ChildrenDentistry },
  { path: '/services/extraction', Page: ToothExtraction },
  { path: '/services/gum', Page: GumTreatment },
  { path: '/services/emergency', Page: EmergencyCare },
]