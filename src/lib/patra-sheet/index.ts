/* The Sankalp Patra as a model and a layout, one definition for the phone and
   the site. Pure: the caller measures text and paints the ops. */

export { patraModel, type PatraModel } from "./model";
export {
  PATRA_W,
  PATRA_H,
  MARGIN,
  SHEET,
  hasDeva,
  layoutPatra,
  extent,
  type Face,
  type SheetWeight,
  type TextStyle,
  type Measure,
  type TextOp,
  type SealOp,
  type Box,
  type Op,
} from "./layout";
