# Refactor Map Schedule UI

The user wants to remove the "pull up tabs" (bottom sheet) and replace it with a right-side drawer to show the day's schedule. This drawer will be triggered by a button on the top right of the week strip/date selector.

## User Review Required

> [!IMPORTANT]
> The bottom sheet will be completely removed. A new button will appear in the date selector header (top right) to open the schedule list.

## Proposed Changes

### Map Screen

#### [MODIFY] [map.tsx](file:///c:/Users/12397/Documents/portfolio/flexroute/app/(tabs)/map.tsx)

1.  **Remove Bottom Sheet**:
    *   Remove `sheetY`, `sheetGesture`, `animatedSheetStyle`.
    *   Remove the `GestureDetector` wrapping the bottom sheet and the `Animated.View` for the bottom sheet.
    *   Remove `SHEET_HEIGHT`, `COLLAPSED_HEIGHT` constants if unused.

2.  **Implement Right Drawer**:
    *   Add state `isScheduleOpen` (or shared value) to control drawer visibility.
    *   Add an `Animated.View` for the drawer:
        *   Position: Absolute, top 0, right 0, bottom 0.
        *   Width: ~75-80% of screen.
        *   Background: Surface color.
        *   Shadow/Elevation.
    *   Add an overlay (semitransparent black) behind the drawer to close it when tapped.
    *   Move the `ScrollView` containing the job list into this drawer.

3.  **Add Trigger Button**:
    *   Import `List` or `CalendarList` icon from `lucide-react-native`.
    *   In `calendarHeader`, add a `TouchableOpacity` with this icon on the far right.
    *   Ensure layout of `calendarHeader` accommodates the new button (it uses `justifyContent: 'space-between'`, might need adjustment to group items).

## Verification Plan

### Manual Verification
- Verify that the bottom sheet is gone.
- Verify that a new button appears in the top right of the date selector.
- Verify that tapping the button opens a drawer from the right side.
- Verify that the drawer contains the job list.
- Verify that the drawer can be closed (close button or tap outside).
