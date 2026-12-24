import quietShelfDesk from '../assets/images/quiet_shelf_desk_1798123208030.jpg';
import thumbnailDuskWindow from '../assets/images/thumbnail_dusk_window_1798123207841.jpg';
import thumbnailMistyCoast from '../assets/images/thumbnail_misty_coast_1798123210572.jpg';
import pressLibraryShelf from '../assets/images/press_library_shelf_1798125447020.jpg';
import letterpressTypesetting from '../assets/images/letterpress_typesetting_1798125448028.jpg';
import cinemaNotebookDesk from '../assets/images/cinema_notebook_desk_1798125448868.jpg';

export const STUDIO_ASSETS = {
  heroShelf: pressLibraryShelf,
  heroDesk: quietShelfDesk,
  letterpressPlate: letterpressTypesetting,
  cinemaPlate: cinemaNotebookDesk,
  backdrops: [
    {
      id: 'dusk',
      label: 'Rain Dusk',
      src: thumbnailDuskWindow,
      alt: 'Rain-streaked window overlooking a twilight cityscape with warm streetlamps',
    },
    {
      id: 'coast',
      label: 'Misty Coast',
      src: thumbnailMistyCoast,
      alt: 'Quiet misty northern coastline at dawn with dark calm water',
    },
    {
      id: 'desk',
      label: 'Linen Desk',
      src: quietShelfDesk,
      alt: 'Open linen-bound book and fountain pen on an ash wood desk in natural afternoon light',
    },
    {
      id: 'shelf',
      label: 'Press Shelf',
      src: pressLibraryShelf,
      alt: 'Independent fine-press oak bookshelf filled with clothbound editions',
    },
  ],
};
