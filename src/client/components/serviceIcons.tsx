import Construction from '@mui/icons-material/ConstructionRounded';
import FormatPaint from '@mui/icons-material/FormatPaintRounded';
import Foundation from '@mui/icons-material/FoundationRounded';
import GridOn from '@mui/icons-material/GridOnRounded';
import Layers from '@mui/icons-material/LayersRounded';
import LocalShipping from '@mui/icons-material/LocalShippingRounded';
import Texture from '@mui/icons-material/TextureRounded';
import type { ReactElement } from 'react';
import type { ServiceId } from '../../shared/services';

export const serviceIcon: Readonly<Record<ServiceId, ReactElement>> = {
  concrete: <Foundation />,
  stucco: <Texture />,
  demo: <Construction />,
  hauls: <LocalShipping />,
  paint: <FormatPaint />,
  sheetrock: <Layers />,
  tile: <GridOn />,
};
