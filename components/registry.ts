/**
 * The component catalogue's only data source.
 *
 * Each entry is the component's own `*.states.ts` file, which imports the real
 * component. The catalogue renders what is here and nothing else, so it cannot
 * show a copy or fall out of date with the component itself.
 *
 * Adding a component to the catalogue: write `X.states.ts` next to it, then add
 * one line to this file.
 */
import {
  COMPONENT_GROUPS,
  FEATURE_AREAS,
  type ComponentGroup,
  type FeatureArea,
  type RegisteredComponent,
} from "./types";

import { cardCarouselStates } from "./layout/CardCarousel/CardCarousel.states";
import { numberFieldStates } from "./form/NumberField/NumberField.states";
import { signalPictureStates } from "./homepage/SignalPicture/SignalPicture.states";
import { fillFromFileStates } from "./presence/FillFromFile/FillFromFile.states";
import { statementCardStates } from "./presence/StatementCard/StatementCard.states";
import { pastWeeksStates } from "./presence/PastWeeks/PastWeeks.states";
import { actionCardStates } from "./insights/ActionCard/ActionCard.states";
import { sidePanelStates } from "./homepage/SidePanel/SidePanel.states";
import { pinnedFootStates } from "./layout/PinnedFoot/PinnedFoot.states";
import { gameplanWelcomeStates } from "./homepage/GameplanWelcome/GameplanWelcome.states";
import { insightOfDayStates } from "./homepage/InsightOfDay/InsightOfDay.states";
import { pageNoteStates } from "./layout/PageNote/PageNote.states";
import { successToastStates } from "./layout/SuccessToast/SuccessToast.states";
import { columnChartStates } from "./charts/ColumnChart/ColumnChart.states";
import { lineChartStates } from "./charts/LineChart/LineChart.states";
import { builderStepStates } from "./playbook/BuilderStep/BuilderStep.states";
import { draftRingStates } from "./playbook/DraftRing/DraftRing.states";
import { menuBarStates } from "./navigation/MenuBar/MenuBar.states";
import { menuDrawerStates } from "./navigation/MenuDrawer/MenuDrawer.states";
import { badgeStates } from "./primitives/Badge/Badge.states";
import { discStates } from "./primitives/Disc/Disc.states";
import { buttonStates } from "./primitives/Button/Button.states";
import { closeButtonStates } from "./primitives/CloseButton/CloseButton.states";
import { iconStates } from "./primitives/Icon/Icon.states";
import { textLinkStates } from "./primitives/TextLink/TextLink.states";
import { wordmarkStates } from "./primitives/Wordmark/Wordmark.states";
import { logoStates } from "./primitives/Logo/Logo.states";
import { inputStates } from "./form/Input/Input.states";
import { selectStates } from "./form/Select/Select.states";
import { toggleGroupStates } from "./form/ToggleGroup/ToggleGroup.states";
import { micButtonStates } from "./form/MicButton/MicButton.states";
import { chipGroupStates } from "./form/ChipGroup/ChipGroup.states";
import { panelStates } from "./layout/Panel/Panel.states";
import { placeholderStateStates } from "./layout/PlaceholderState/PlaceholderState.states";
import { stepBarStates } from "./layout/StepBar/StepBar.states";
import { sheetStates } from "./layout/Sheet/Sheet.states";
import { confirmDialogStates } from "./layout/ConfirmDialog/ConfirmDialog.states";
import { stepHeaderStates } from "./onboarding/StepHeader/StepHeader.states";
import { stepActionsStates } from "./onboarding/StepActions/StepActions.states";
import { onboardingStepsStates } from "./onboarding/OnboardingSteps/OnboardingSteps.states";
import { noticeStates } from "./onboarding/Notice/Notice.states";
import { welcomeSplitStates } from "./onboarding/WelcomeSplit/WelcomeSplit.states";
import { guidePageStates } from "./onboarding/GuidePage/GuidePage.states";
import { chatMessageStates } from "./chat/ChatMessage/ChatMessage.states";
import { advisorMarkStates } from "./chat/AdvisorMark/AdvisorMark.states";
import { quickRepliesStates } from "./chat/QuickReplies/QuickReplies.states";
import { chatComposerStates } from "./chat/ChatComposer/ChatComposer.states";
import { destinationStubStates } from "./layout/DestinationStub/DestinationStub.states";
import { conciergePillStates } from "./navigation/ConciergePill/ConciergePill.states";
import { conciergePanelStates } from "./navigation/ConciergePanel/ConciergePanel.states";
import { entryLinkStates } from "./homepage/EntryLink/EntryLink.states";
import { sparkStates } from "./homepage/Spark/Spark.states";
import { baselineListStates } from "./homepage/BaselineList/BaselineList.states";
import { outcomeNextStates } from "./loop/OutcomeNext/OutcomeNext.states";
import { switchStates } from "./form/Switch/Switch.states";
import { settingsGroupStates } from "./profile/SettingsGroup/SettingsGroup.states";
import { settingsRowStates } from "./profile/SettingsRow/SettingsRow.states";
import { detailPanelStates } from "./profile/DetailPanel/DetailPanel.states";
import { deletionDetailStates } from "./profile/DeletionDetail/DeletionDetail.states";
import { notificationsDetailStates } from "./profile/NotificationsDetail/NotificationsDetail.states";
import { checkboxStates } from "./form/Checkbox/Checkbox.states";
import { codeFieldStates } from "./form/CodeField/CodeField.states";
import { providerButtonsStates } from "./login/ProviderButtons/ProviderButtons.states";
import { mailNotificationStates } from "./login/MailNotification/MailNotification.states";
import { signInEmailStates } from "./login/SignInEmail/SignInEmail.states";
import { accountPickerStates } from "./login/AccountPicker/AccountPicker.states";

import { revisionControlsStates } from "./playbook/RevisionControls/RevisionControls.states";
import { versionHistoryStates } from "./playbook/VersionHistory/VersionHistory.states";
import { toolPickerStates } from "./playbook/ToolPicker/ToolPicker.states";
import { libraryEmptyStates } from "./playbook/LibraryEmpty/LibraryEmpty.states";
import { dropdownMenuStates } from "./form/DropdownMenu/DropdownMenu.states";
import { listStates } from "./layout/List/List.states";
import { librarySearchStates } from "./playbook/LibrarySearch/LibrarySearch.states";
import { libraryTabsStates } from "./playbook/LibraryTabs/LibraryTabs.states";
import { cohortFigureStates } from "./enterprise/CohortFigure/CohortFigure.states";
import { profileLinkStates } from "./enterprise/ProfileLink/ProfileLink.states";
import { readinessBarsStates } from "./enterprise/ReadinessBars/ReadinessBars.states";
import { dateRangePickerStates } from "./enterprise/DateRangePicker/DateRangePicker.states";
import { inviteCodeStates } from "./enterprise/InviteCode/InviteCode.states";
import { cohortFormStates } from "./enterprise/CohortForm/CohortForm.states";
import { weeklyTrendStates } from "./enterprise/WeeklyTrend/WeeklyTrend.states";
import { meterStates } from "./enterprise/Meter/Meter.states";
// Scratch work: Onboarding Concepts 1 and 2, set aside 2 Oct, brought back to play with.

export const registry: RegisteredComponent[] = [
  badgeStates,
  discStates,
  buttonStates,
  closeButtonStates,
  iconStates,
  textLinkStates,
  wordmarkStates,
  logoStates,
  inputStates,
  selectStates,
  toggleGroupStates,
  micButtonStates,
  chipGroupStates,
  dropdownMenuStates,
  panelStates,
  placeholderStateStates,
  stepBarStates,
  sheetStates,
  confirmDialogStates,
  listStates,
  stepHeaderStates,
  stepActionsStates,
  onboardingStepsStates,
  noticeStates,
  welcomeSplitStates,
  guidePageStates,
  chatMessageStates,
  advisorMarkStates,
  quickRepliesStates,
  chatComposerStates,
  destinationStubStates,
  conciergePillStates,
  conciergePanelStates,
  entryLinkStates,
  cardCarouselStates,
  signalPictureStates,
  statementCardStates,
  pastWeeksStates,
  fillFromFileStates,
  actionCardStates,
  sidePanelStates,
  pinnedFootStates,
  gameplanWelcomeStates,
  insightOfDayStates,
  pageNoteStates,
  successToastStates,
  columnChartStates,
  lineChartStates,
  builderStepStates,
  draftRingStates,
  menuBarStates,
  menuDrawerStates,
  numberFieldStates,
  baselineListStates,
  sparkStates,
  outcomeNextStates,
  switchStates,
  settingsGroupStates,
  settingsRowStates,
  detailPanelStates,
  deletionDetailStates,
  notificationsDetailStates,
  checkboxStates,
  codeFieldStates,
  providerButtonsStates,
  mailNotificationStates,
  signInEmailStates,
  accountPickerStates,
  revisionControlsStates,
  versionHistoryStates,
  toolPickerStates,
  libraryEmptyStates,
  librarySearchStates,
  libraryTabsStates,
  cohortFigureStates,
  profileLinkStates,
  readinessBarsStates,
  dateRangePickerStates,
  inviteCodeStates,
  cohortFormStates,
  weeklyTrendStates,
  meterStates,
  // Scratch work: Onboarding Concepts 1 and 2.
];

/** URL-safe id for a component, used for catalogue deep links. */
export function componentId(component: RegisteredComponent): string {
  return component.name.toLowerCase();
}

export function getComponent(id: string): RegisteredComponent | undefined {
  return registry.find((component) => componentId(component) === id);
}

/** The core library grouped by type, in the order declared in `types.ts`,
 *  with empty groups dropped. Feature pieces are left out; see
 *  `registryByFeature`. */
export function registryByGroup(
  components: RegisteredComponent[] = registry
): { group: ComponentGroup; components: RegisteredComponent[] }[] {
  return COMPONENT_GROUPS.map((group) => ({
    group,
    components: components
      .filter((component) => !component.feature && component.group === group)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((entry) => entry.components.length > 0);
}

/** Components one feature alone uses, grouped by that feature. */
export function registryByFeature(
  components: RegisteredComponent[] = registry
): { feature: FeatureArea; components: RegisteredComponent[] }[] {
  return FEATURE_AREAS.map((feature) => ({
    feature,
    components: components
      .filter((component) => component.feature === feature)
      .sort((a, b) => a.name.localeCompare(b.name)),
  })).filter((entry) => entry.components.length > 0);
}
