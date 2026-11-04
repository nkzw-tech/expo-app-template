// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { BottomSheetModal as OriginalBottomSheetModal } from '@gorhom/bottom-sheet';
import { withUniwind } from 'uniwind';

export const BottomSheetModal = withUniwind(OriginalBottomSheetModal);

export type BottomSheetModal = OriginalBottomSheetModal;
