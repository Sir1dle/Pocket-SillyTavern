import {personaPhotoSheet,type PersonaPhotoChoice} from './components/lumistry-user-photo.js'
import {renderLumistry,newDatingUI,backDating,acknowledgeWorldReview,profileAuthoringSources} from './apps/lumistry.js'
import {datingFor,datingDisplayState} from '../domain/lumistry.js'
import {acknowledgeSetupSettings} from './apps/lumistry-settings-state.js'
import {acknowledgeFilterSave,filterScopeKey} from './apps/lumistry-filters.js'
import { attachmentMenu } from './components/attachment-menu.js'
import { stickerTray } from './apps/sticker-library-app.js'
import { nativeFor } from '../domain/native-apps.js'
import { renderNativeApp, newNativeUI } from './apps/native-apps.js'
import { NATIVE_APP_IDS, type NativeApp } from '../domain/native-apps.js'
import {renderSpotifyShareCard,spotifyShareSheet,spotifyPlayer,type SpotifySharePreview} from './components/spotify-share.js'
import {renderLumistryCapture} from './components/lumistry-capture.js'
import {pocketShareSheet} from './components/pocket-share-sheet.js'
import {createPocketCapture} from '../domain/pocket-sharing.js'
import {lumistryCaptureText} from '../domain/lumistry-sharing.js'
import { socialGif, type SocialGif } from '../domain/social-extras.js'
import {personaWallpaperActive} from '../domain/wallpaper-scope.js'
import { GALLERY_PAGE_SIZE } from '../domain/gallery-page.js'
import { VoiceMessagePlayer } from './components/voice-message.js'
import type {
  CalendarEvent,
  DevicePreferences,
  GalleryResult,
  PhoneApp,
  PhoneCapabilities,
  PhoneNote,
  PhoneNotification,
  PocketGenerationInfo,
  PocketContextDiagnostics,
  ChatPocketPersona,
  PocketOperationProgress,
  PocketImageDiagnosticEntry,
  PocketContactSourceOption,
  PocketContactDraft,
  PhoneEventSuggestion,
  PocketNpcBankEntry,
  PocketContactGroup,
  PocketActivity,
  PocketTurnCandidateOrigin,
  PocketRoute,
  PocketResolvedImage,
  PocketResolvedWallpapers,
  PocketDeviceIdentity,
  PhoneState,
  PhoneTracker,
  SwarmVisualProfile,
} from '../types.js'
import { LAUNCHER_APPS, normalizeLauncherLayout, pocketAppInstalled, pocketInstalledApps } from '../domain/launcher.js'
import { defaultPreferences, normalizePreferences, wallpaperCss } from '../domain/preferences.js'
import { normalizePocketRoute } from '../domain/navigation.js'
import { conversationActorIds, listPocketActors, normalizeActorName, resolvePocketActor } from '../domain/actors.js'
import { activityDeviceOwner, conversationDeviceActorIds, conversationUnreadForDevice, conversationVisibleOnDevice, notificationBelongsToDevice, pocketPersonaActorId } from '../domain/device.js'
import { applyMobilePhoneSurface, applyVisualViewportSurface, calculatePhoneSurface, clampLauncherPosition, clearVisualViewportSurface, currentViewport, desktopDockSize, LAUNCHER_SIZE, PHONE_ASPECT, resolveLauncherPosition } from './surface.js'
import { applyPocketTouchScroll, resolvePocketTouchScrollMode } from './touch-scroll.js'
import type { PocketPromptReview, PromptDeliverySettings } from '../domain/prompt-delivery.js'
import { renderSettingsView } from './apps/settings.js'
import { renderTrackersView } from './apps/trackers.js'
import { renderMessagesView } from './apps/messages.js'
import { renderContactsView } from './apps/contacts.js'
import type { ContactBrowserSession } from './apps/contacts-browser.js'
import type { IdentityProfile } from '../domain/identity-profiles.js'
import { identityProfileControls, refreshIdentityProfileControls } from './components/identity-profiles.js'
import { weatherConditionKind, weatherGlyph, weatherOutlook } from './components/weather-outlook.js'
import type { ContactView } from './apps/contacts.js'
import { showLorebookContactPicker, type LorebookContactProgress } from './components/lorebook-contacts.js'
import { renderNotificationsView } from './apps/notifications.js'
import { PocketRouteHistory } from './router.js'
import { activityReceipt, type ActivityRenderOptions } from './activity.js'
import { installEventQuickstartCards } from './components/event-quickstart.js'
import { refreshPhoneSequences, type PhoneSequenceEntry } from './components/phone-sequence.js'
import { wallpaperChoice, wallpaperDestinationLabel, type WallpaperDestination } from './components/wallpaper-choice.js'
import type { PocketImageTarget } from './components/image-picker.js'
import { disclosure, fieldBlock, outgoingSurface, showPocketSheet } from './components/ui.js'
import { cropAvatarPhoto } from './components/avatar-crop.js'
import { activityClock } from '../domain/activity-clock.js'
import { refreshActivityConnectors } from './components/activity-connectors.js'
import { containsSelector, affectsInlineActivity } from './components/host-mutations.js'
import { renderAppReviewControl } from './components/app-review-control.js'
import { isFreeformChat } from '../domain/freeform.js'
import type { FreeformDirectory, FreeformSession } from '../domain/freeform.js'
import {renderSessionManager} from './components/session-manager.js'
import { renderFreeformLock } from './components/freeform-lock.js'
import { renderPocketPortal } from './components/pocket-portal.js'
import type { PocketPortalView } from './components/pocket-portal.js'
import { renderDevicePicker } from './components/device-picker.js'
import { button, dateTimeLocal, el, formatDate, formatTime, inputValue, requestId } from './shared.js'
import type { PageAction } from './shared.js'
import { renderLauncher, type LauncherSession } from './apps/launcher.js'
import {timeskipMinutes} from '../domain/timeskip.js'
import {ICON_PACKS,iconPackPicker} from './components/appearance-controls.js'
import { launcherIcon } from './components/launcher-icons.js'
import { renderAppStore as renderAppStoreView, updateAppStore as updateAppStoreView, type AppStoreSession } from './apps/app-store.js'
import { isSocialApp } from '../domain/social.js'
import type { SocialApp } from '../domain/social.js'
import { renderSocial as renderSocialView, type SocialSession } from './apps/social.js'
import type {
  SpindleDrawerTabHandle,
  SpindleDockPanelHandle,
  SpindleFloatWidgetHandle,
  SpindleFrontendContext,
} from 'lumiverse-spindle-types'

type Cleanup = () => void
type BackendPayload = Record<string, any>

const PHONE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.7" y="2.5" width="10.6" height="19" rx="2.6"/><path d="M10 5h4M10.7 18.7h2.6"/></svg>'

const EMPTY_RESOLVED_IMAGE: PocketResolvedImage = { url: '', status: 'empty', sourceKind: 'none', sourceLabel: 'Theme gradient' }

function pocketDeviceKey(chatId: string, characterId: string, deviceOwnerActorId: string): string {
  return [chatId || '_none', characterId || '_none', deviceOwnerActorId || '_unassigned'].map((value) => encodeURIComponent(value)).join('::')
}

function pocketSurfaceId(): string {
  return requestId('pocket_surface').replace(/[^a-zA-Z0-9_-]/g, '_')
}

const ICONS: Record<string, string> = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 10 8.5-7 8.5 7v9.5a1.5 1.5 0 0 1-1.5 1.5h-5v-6H10v6H5a1.5 1.5 0 0 1-1.5-1.5z"/></svg>',
  messages: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.6A8 8 0 1 1 20.5 11.5Z"/><path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01"/></svg>',
  contacts: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 8h5M18.5 5.5v5"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5h3l1.5-2h7l1.5 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  gallery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m4.5 18 4.7-4.7 3.1 3.1 2.2-2.2 5 5"/></svg>',
  notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5"/></svg>',
  weather: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 18.5h9a4 4 0 0 0 .4-8A6 6 0 0 0 6 12.5a3 3 0 0 0 2 6Z"/><path d="M8 5V3M4.5 7 3 5.5M11.5 7 13 5.5"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3M14 14h3M7 18h3"/></svg>',
  trackers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.8 1.8 0 0 0 .4 2l.1.1-2.8 2.8-.1-.1a1.8 1.8 0 0 0-2-.4 1.8 1.8 0 0 0-1.1 1.6v.2H10V21a1.8 1.8 0 0 0-1.1-1.6 1.8 1.8 0 0 0-2 .4l-.1.1L4 17.1l.1-.1a1.8 1.8 0 0 0 .4-2A1.8 1.8 0 0 0 3 13.9h-.2V10H3a1.8 1.8 0 0 0 1.6-1.1 1.8 1.8 0 0 0-.4-2l-.1-.1L6.9 4l.1.1a1.8 1.8 0 0 0 2 .4A1.8 1.8 0 0 0 10 3V2.8h4V3a1.8 1.8 0 0 0 1.1 1.6 1.8 1.8 0 0 0 2-.4l.1-.1L20 6.9l-.1.1a1.8 1.8 0 0 0-.4 2 1.8 1.8 0 0 0 1.6 1.1h.2V14h-.2a1.8 1.8 0 0 0-1.7 1Z"/></svg>',
  notifications: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3-7.2 18-3.2-7.6L3 10zM10.6 13.4 21 3"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c.5 4.2 2.8 6.5 7 7-4.2.5-6.5 2.8-7 7-.5-4.2-2.8-6.5-7-7 4.2-.5 6.5-2.8 7-7Z"/><path d="M19 16.5c.2 2 1.3 3.1 3 3.3-1.7.2-2.8 1.3-3 3.2-.2-1.9-1.3-3-3-3.2 1.7-.2 2.8-1.3 3-3.3Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/></svg>',
}

const APP_META = LAUNCHER_APPS

function icon(name: string): HTMLSpanElement {
  const node = el('span')
  node.innerHTML = ICONS[name] || ICONS.home
  return node
}

function iconButton(name: string, label: string): HTMLButtonElement {
  const node = button('', 'lp-button lp-button-icon')
  node.setAttribute('aria-label', label)
  node.appendChild(icon(name))
  return node
}

class PocketController {
  private voicePlayer = new VoiceMessagePlayer()
  private inlineVoicePlayer = new VoiceMessagePlayer()
  private ctx: SpindleFrontendContext
  private readonly surfaceId = pocketSurfaceId()
  private cleanups: Cleanup[] = []
  private drawer: SpindleDrawerTabHandle
  private dockPanel: SpindleDockPanelHandle | null = null
  private dockSide: DevicePreferences['desktopDockSide'] | null = null
  private dockFocusObserver: MutationObserver | null = null
  private dockVisibilityCleanup: Cleanup | null = null
  private widget: SpindleFloatWidgetHandle | null = null
  private mobileWidget: SpindleFloatWidgetHandle | null = null
  private widgetRoot: HTMLDivElement | null = null
  private handsetHost: HTMLDivElement
  private launcher: HTMLButtonElement
  private launcherBadge: HTMLSpanElement
  private shell: HTMLDivElement
  private screen: HTMLElement
  private alert: HTMLElement
  private clock: HTMLSpanElement
  private expanded = false
  private currentApp: PhoneApp = 'home'
  private launcherSessions = new Map<string, LauncherSession>()
  private launcherSaves = new Map<string, string>()
  private storeSessions = new Map<string, AppStoreSession>()
  private storeSaves = new Map<string, string>()
  private socialSessions = new Map<string, SocialSession>()
  private socialGifRequests = new Map<string, { resolve:(gifs:SocialGif[])=>void; reject:(error:Error)=>void; timer:ReturnType<typeof setTimeout> }>()
  private socialRequests = new Map<string, string>()
  private socialRequestModes = new Map<string, 'refresh' | 'reply'>()
  private settledSocialRequests = new Set<string>()
  private socialDmRequests = new Map<string, { key: string; accountId: string }>()
  private socialImages = new Map<string, { key: string; app: SocialApp; context: { chatId: string | null; characterId: string | null }; owner: string; targetServer?: string; previousId?: string; previousPreview?: string }>()
  private portalView: PocketPortalView = 'home'
  private freeformDirectory: FreeformDirectory | null = null
  private freeformSession: FreeformSession | null = null
  private freeformDraft = { personaId: '', sessionId: '', name: '' }
  private freeformRequest = ''
  private freeformListRequest = ''
  private freeformListPreferenceRevision = 0
  private freeformCopyRequest = ''
  private sessionManageRequest=''
  private sessionManageError=''
  private sessionManageFocus=false
  private sessionManagerFilter={personaId:'',query:''}
  private sessionNameDrafts=new Map<string,string>()
  private freeformError = ''
  private loreLogs: import('../types.js').PocketLoreRetrievalLog[] | null = null
  private imageDiagnostics: PocketImageDiagnosticEntry[] | null = null
  private imageDiagnosticsRequest = ''
  private loreLogRequest = ''
  private state: PhoneState | null = null
  private preferences: DevicePreferences = defaultPreferences()
  private pocketEnabled = true
  private pocketPowerRequest = ''
  private pocketPowerSaving = false
  private pocketPowerError = ''
  private settingsDraft: DevicePreferences | null = null
  private portraitRefreshRequest=''
  private portraitRefreshStatus=''
  private portraitChoices:Array<{id:string;name:string;description:string;avatarUrl:string}>=[]
  private settingsSaveTimer = 0
  private settingsRevision = 0
  private settingsSaveRevisions = new Map<string,number>()
  private activePersona: { id: string; name: string } | null = null
  private caps: PhoneCapabilities | null = null
  private swarmProfile: SwarmVisualProfile | null = null
  private generation: PocketGenerationInfo | null = null
  private conversationWallpapers:Record<string,string>={}
  private resolvedWallpapers: PocketResolvedWallpapers = {
    deviceHome: { ...EMPTY_RESOLVED_IMAGE }, deviceChat: { ...EMPTY_RESOLVED_IMAGE },
    personaHome: { ...EMPTY_RESOLVED_IMAGE }, personaChat: { ...EMPTY_RESOLVED_IMAGE },
  }
  private contextPreview: PocketContextDiagnostics | null = null
  private promptReview: PocketPromptReview | null = null
  private promptReviewRequest = ''
  private promptReviewError = ''
  private promptSaveRequest = ''
  private promptDrafts = new Map<string, PromptDeliverySettings>()
  private personaPreview: ChatPocketPersona | null = null
  private operations = new Map<string, PocketOperationProgress>()
  private router = new PocketRouteHistory()
  private gallery: GalleryResult = { data: [], total: 0 }
  private galleryScope = 'chat'
  private galleryRequestId = ''
  private galleryLoading = false
  private galleryActionButtons = new Map<string, { button: HTMLButtonElement; idle: string; feedback?: HTMLElement; complete?: () => void }>()
  private pendingWallpaperSelection: (WallpaperDestination & { route: PocketRoute; contextKey: string }) | null = null
  private pendingWallpaperTarget: PocketImageTarget | null = null
  private pendingContactPhotoId = ''
  private pendingContactPhotoDraft: PocketContactDraft | null = null
  private selectedContactId = ''
  private selectedContactView: ContactView = 'list'
  private selectedContactGroupId = ''
  private npcBankGroups: PocketContactGroup[] = []
  private collectionDrafts = new Map<string, Record<string, unknown>>()
  private collectionRequest = ''
  private collectionRequestKey = ''
  private npcBriefs = new Map<string, string>()
  private contactBrowsers = new Map<string, ContactBrowserSession>()
  private contactFormDrafts = new Map<string, Array<{ value: string; checked: boolean }>>()
  private npcDraft: PocketContactDraft | null = null
  private previousNpcDraft: PocketContactDraft | null = null
  private selectedConversationId = ''
  private deviceOwnerActorId = ''
  private syncIndicator: HTMLDivElement
  private syncIndicatorTimer = 0
  private selectedConversationView: 'thread' | 'new-group' | 'group-editor' | 'group-detail' = 'thread'
  private groupDrafts = new Map<string, { title: string; participants: string[] }>()
  private groupSaveRequest = ''
  private groupSaveDraftKey = ''
  private trackerDrafts = new Map<string, Record<string, unknown>>()
  private trackerSaveRequest = ''
  private trackerMutationRequest = ''
  private trackerJevRequest = ''
  private jevWorking = false
  private jevKeyConfigured = false
  private trackerSaveDraftKey = ''
  private cameraDraft = { scene: '', enhance: undefined as boolean | undefined }
  private selectedMessageId = ''
  private pendingMessageScrollId = ''
  private selectedNoteId = ''
  private manualEventConversationId = ''
  private chatPhotoSelection: {conversationId:string;context:{chatId:string|null;characterId:string|null};caption:string} | null = null
  private datingUI=newDatingUI()
  private datingRequest=''
  private datingProfileRequest=''
  private datingProfileAction=''
  private datingLastAction=''
  private datingExchangeId=''
  private pendingDatingPhoto=''
  private personaPhotoDraft:{conversationId:string;draft:PersonaPhotoChoice}|null=null
  private stickerTrayConversationId=''
  private attachmentMenuDispose:(()=>void)|null=null
  private nativeUI=newNativeUI()
  private nativeBusy:Partial<Record<NativeApp,string>>={}
  private nativeStatus:Partial<Record<NativeApp,string>>={}
  private nativeErrors:Partial<Record<NativeApp,string>>={}
  private nativeRequests=new Map<string,{app:NativeApp;context:string;action:string;done?:()=>void}>()
  private pendingNativeSticker:{description:string;caption:string;packId?:string;name?:string}|null=null
  private spotifyTarget=''
  private spotifyPlayerState:{key:string;requestId:string;loading:boolean;preview?:SpotifySharePreview;error?:string}|null=null
  private sharingDraft={sourceId:'',target:'',ids:[] as string[],caption:''}
  private communityRequests=new Map<string,(payload:BackendPayload)=>void>()
  private actorProfileRequests = new Map<string, { chatId: string; characterId: string; route: string }>()
  private lorebookPicker: { dismiss: () => void; scope: string } | null = null
  private lorebookProgress = new Map<string, (value: LorebookContactProgress) => void>()
  private chatPhotoRequests = new Map<string,(payload:BackendPayload)=>void>()
  private selectedEventId = ''
  private pendingEventSuggestion: { conversationId: string; messageId: string; suggestion: PhoneEventSuggestion } | null = null
  private selectedTrackerId = ''
  private selectedGalleryImageId = ''
  private selectedSettingsSection = ''
  private selectedTrackerView: 'detail' | 'config' = 'detail'
  private cameraVariants: Array<{ id: string; url: string }> = []
  private cameraPreview = ''
  private cameraContactId = ''
  private cameraReady = false
  private cameraImageId = ''
  private cameraOptions = { purpose: 'scene', aspect: '', connectionId: '', model: '' }
  private imageConnections: Array<{ id: string; name: string }> = []
  private pendingAvatarDraft: { requestId: string; draft: PocketContactDraft | null } | null = null
  private cameraFocus = { x: 50, y: 50 }
  private cameraNpcDraft: PocketContactDraft | null = null
  private cameraProgress = ''
  private cameraBusy = false
  private cameraRequestId = ''
  private conversationSelectionMode = false
  private selectedConversationIds = new Set<string>()
  private conversationDeleteRequest = ''
  private conversationDeleteDismiss: (() => void) | null = null
  private messageRequests = new Map<string, { conversationId: string; speakerContactId: string; phase: 'checking' | 'pending' }>()
  private messageDrafts = new Map<string, string>()
  private groupSpeakerSelections = new Map<string, string>()
  private manualMessageOverrides = new Set<string>()
  private focusedHandoffRelays = new Set<string>()
  private contactSources: PocketContactSourceOption[] = []
  private npcBank: PocketNpcBankEntry[] = []
  private identityProfiles: IdentityProfile[] = []
  private appReviewScopes = new Map<string, string>()
  private contactSourcesRequested = false
  private lastTagKeys = new Set<string>()
  private tagKeyOrder: string[] = []
  private destroyed = false
  private collapseTimer = 0
  private alertTimer = 0
  private launcherFocus: HTMLElement | null = null
  private suppressLauncherClick = false
  private launcherPointer: { x: number; y: number } | null = null
  private lastLauncherWindowWidth = typeof window !== 'undefined' ? window.innerWidth : 0
  private pendingRoute: PocketRoute | null = null
  private injectedActivities = new Map<string, Element>()
  private pendingActivities = new Map<string, number>()
  private knownActivities = new Map<string, PocketActivity>()
  private provisionalActivities = new Map<string, { activity: PocketActivity; origin: PocketTurnCandidateOrigin }>()
  private inlineArtifactObserver: MutationObserver | null = null
  private inlineMountFrame = 0
  private viewCleanups: Cleanup[] = []
  private receiptSweepTimer = 0
  private notificationTimer = 0
  private notificationIsland: HTMLButtonElement
  private customStyle: HTMLStyleElement
  private setupModalOpen = false
  private setupModalBody: HTMLDivElement | null = null
  private setupConnectionSettings: HTMLElement | null = null
  private setupModalDismiss: (() => void) | null = null
  private authoringSheetDismiss: (() => void) | undefined
  private setupPersonaEditing = false
  private setupControlCleanups: Cleanup[] = []
  private settledOperationRequests = new Set<string>()
  private composerReferencePill: HTMLDivElement | null = null
  private composerSyncFrame = 0
  private lastComposerReferenceId = ''
  constructor(ctx: SpindleFrontendContext) {
    this.ctx = ctx
    this.drawer = ctx.ui.registerDrawerTab({
      id: 'lumiphone',
      title: 'Pocket',
      shortName: 'Pocket',
      headerTitle: 'Pocket',
      description: 'Open the character-aware roleplay phone',
      keywords: ['phone', 'messages', 'camera', 'gallery', 'journal', 'calendar', 'timeline', 'tracker'],
      iconSvg: PHONE_ICON,
    })
    this.launcher = el('button', 'lumiphone-launcher')
    this.launcher.type = 'button'
    this.launcher.title = 'Open Pocket'
    this.launcher.setAttribute('aria-label', 'Open Pocket')
    const launcherPhone = el('span', 'lumiphone-launcher-phone')
    launcherPhone.setAttribute('aria-hidden', 'true')
    const launcherScreen = el('span', 'lumiphone-launcher-screen')
    for (let index = 0; index < 4; index++) launcherScreen.append(el('i'))
    launcherPhone.append(launcherScreen)
    this.launcher.append(launcherPhone)
    this.launcherBadge = el('span', 'lumiphone-badge')
    this.launcherBadge.hidden = true
    this.launcher.appendChild(this.launcherBadge)
    this.handsetHost = el('div', 'lumiphone-widget-root lumiphone-handset-host')
    this.shell = el('div', 'lumiphone-shell')
    this.shell.hidden = true
    const status = el('div', 'lumiphone-statusbar')
    const dismiss = iconButton('back', 'Dismiss phone')
    dismiss.className = 'lumiphone-dismiss'
    dismiss.addEventListener('click', () => this.close())
    this.clock = el('span', 'lumiphone-time', formatTime(new Date()))
    const island = button('', 'lumiphone-island')
    island.setAttribute('aria-label', 'Open Notification Center')
    island.addEventListener('click', () => this.openPocket({ app: 'notifications' }))
    this.notificationIsland = island
    const signals = el('span', 'lumiphone-signals')
    const bars = el('span', 'lumiphone-signal-bars')
    for (let i = 0; i < 4; i += 1) bars.appendChild(el('i'))
    signals.append(bars, el('span', '', '5G'), el('span', 'lumiphone-battery'))
    const statusLeading = el('div', 'lumiphone-status-leading')
    statusLeading.append(dismiss, this.clock)
    status.append(statusLeading, island, signals)
    this.screen = el('main', 'lumiphone-screen')
    this.alert = el('div', 'lp-alert')
    this.alert.hidden = true
    this.syncIndicator = el('div', 'lumiphone-sync-indicator')
    this.syncIndicator.hidden = true
    const homebar = el('div', 'lumiphone-homebar')
    const homeButton = button('')
    homeButton.setAttribute('aria-label', 'Home or dismiss phone')
    homebar.appendChild(homeButton)
    this.customStyle = document.createElement('style')
    this.customStyle.dataset.pocketCustomCss = 'true'
    this.shell.append(status, this.syncIndicator, this.screen, homebar, this.alert, this.customStyle)
    this.syncSurfaceIdentity()
    this.launcher.addEventListener('pointerdown', (event) => { this.launcherPointer = { x: event.clientX, y: event.clientY } })
    this.launcher.addEventListener('pointermove', (event) => {
      if (!this.launcherPointer) return
      if (Math.hypot(event.clientX - this.launcherPointer.x, event.clientY - this.launcherPointer.y) > 7) this.suppressLauncherClick = true
    })
    this.launcher.addEventListener('pointerup', () => { this.launcherPointer = null })
    this.launcher.addEventListener('pointercancel', () => { this.launcherPointer = null })
    this.launcher.addEventListener('click', (event) => {
      if (this.suppressLauncherClick) { event.preventDefault(); this.suppressLauncherClick = false; return }
      this.open()
    })
    homeButton.addEventListener('click', () => {
      if (this.currentApp !== 'home') this.home()
      else if (!this.leaveLauncher()) this.close()
    })
    this.installSwipeDismiss(status)
    this.installNotificationPull(status)
    this.renderDrawerLanding()
    this.installHostIntegrations()
    this.tickClock()
    this.pocketPowerRequest = requestId('pocket_power')
    this.send('lumiphone:get_enabled', { requestId: this.pocketPowerRequest })
    this.refresh()
  }

  destroy(): void {
    this.conversationDeleteDismiss?.()
    this.lorebookPicker?.dismiss(); this.lorebookPicker = null; this.lorebookProgress.clear()
    for(const job of this.socialGifRequests.values()){clearTimeout(job.timer);job.reject(new Error('Pocket was closed.'))};this.socialGifRequests.clear()
    this.voicePlayer.stop()
    this.inlineVoicePlayer.stop()
    this.setupModalDismiss?.()
    this.authoringSheetDismiss?.()
    this.destroyed = true
    for (const id of [...this.socialImages.keys()]) this.cancelSocialImage(id)
    window.clearTimeout(this.collapseTimer)
    window.clearTimeout(this.alertTimer)
    window.clearInterval(this.receiptSweepTimer)
    window.clearTimeout(this.notificationTimer)
    window.clearTimeout(this.syncIndicatorTimer)
    window.clearTimeout(this.settingsSaveTimer)
    if (this.inlineMountFrame) cancelAnimationFrame(this.inlineMountFrame)
    this.inlineArtifactObserver?.disconnect()
    this.inlineArtifactObserver = null
    for (const cleanup of this.cleanups.splice(0)) {
      try { cleanup() } catch { /* best effort */ }
    }
    this.widget?.destroy()
    this.mobileWidget?.destroy()
    this.releaseDockPanel()
    for (const injected of this.injectedActivities.values()) this.ctx.dom.uninject(injected)
    this.injectedActivities.clear()
    for (const cleanup of this.viewCleanups.splice(0)) cleanup()
    this.drawer.destroy()
  }

  private installHostIntegrations(): void {
    this.cleanups.push(installEventQuickstartCards(this.ctx))
    this.cleanups.push(this.drawer.onActivate(() => this.renderDrawerLanding()))
    const action = this.ctx.ui.registerInputBarAction({
      id: 'open-lumiphone',
      label: 'Open Pocket',
      subtitle: 'Open the character-aware roleplay phone',
      iconSvg: PHONE_ICON,
    })
    this.cleanups.push(action.onClick(() => this.open()))
    this.cleanups.push(() => action.destroy())
    this.cleanups.push(this.ctx.messages.registerTagInterceptor(
      { tagName: 'lumi-phone', removeFromMessage: true },
      (payload) => {
        if (!this.pocketEnabled || payload.isStreaming) return
        const key = `${payload.messageId || ''}:${payload.fullMatch}`
        if (this.lastTagKeys.has(key)) return
        this.lastTagKeys.add(key)
        this.tagKeyOrder.push(key)
        while (this.tagKeyOrder.length > 120) {
          const old = this.tagKeyOrder.shift()
          if (old) this.lastTagKeys.delete(old)
        }
        const active = this.ctx.getActiveChat()
        this.ctx.sendToBackend({
          type: 'lumiphone:model_action',
          requestId: requestId('tag'),
          chatId: payload.chatId || active.chatId,
          characterId: active.characterId,
          attrs: payload.attrs,
          content: payload.content,
          messageId: payload.messageId,
          fullMatch: payload.fullMatch,
          idempotencyKey: `tag:${payload.messageId || ''}:${payload.fullMatch}`,
        })
      },
    ))
    // During streaming, hide the display pointer. After commit the backend rewrites
    // it in-place to a durable exact-position anchor for the specific swipe.
    this.cleanups.push(this.ctx.messages.registerTagInterceptor(
      { tagName: 'pocket-artifact', removeFromMessage: true },
      () => {},
    ))
    this.cleanups.push(this.ctx.messages.registerTagInterceptor(
      { tagName: 'pocket-commit', removeFromMessage: true },
      () => {},
    ))
    this.installInlineArtifactObserver()
    this.cleanups.push(this.ctx.onBackendMessage((payload) => this.onBackend(payload as BackendPayload)))
    this.cleanups.push(this.ctx.events.on('CHAT_SWITCHED', () => {
      if (this.freeformSession) { if (this.currentApp === 'settings') this.render(false); return }
      this.setupModalDismiss?.()
      this.settledOperationRequests.clear()
      this.operations.clear()
      this.personaPreview = null
      this.clearActivitySurfaces(true, true)
      this.hideComposerReferencePill()
      this.refresh()
      window.setTimeout(() => this.sweepActivityReceipts(), 0)
    }))
    const returned = (event: Event) => {
      const detail = (event as CustomEvent).detail
      if (detail?.extensionId === 'lumiphone') this.refresh()
    }
    window.addEventListener('spindle:desktop-widget-returned', returned)
    this.cleanups.push(() => window.removeEventListener('spindle:desktop-widget-returned', returned))
    const resize = () => {
      if (this.expanded) this.resizeExpanded()
      this.reclampLauncherPosition()
    }
    window.addEventListener('resize', resize)
    this.cleanups.push(() => window.removeEventListener('resize', resize))
    // CSS zoom changes don't fire window.resize. Ignore unrelated styles such
    // as modal scroll locks: host placement updates can rerender those modals.
    const readUiScale = () => getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale')
    let uiScale = readUiScale()
    const scaleObserver = new MutationObserver(() => {
      const next = readUiScale()
      if (next === uiScale) return
      uiScale = next
      resize()
    })
    scaleObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class'] })
    scaleObserver.observe(document.body, { attributes: true, attributeFilter: ['style', 'class'] })
    this.cleanups.push(() => scaleObserver.disconnect())
    window.visualViewport?.addEventListener('resize', resize)
    this.cleanups.push(() => window.visualViewport?.removeEventListener('resize', resize))
    window.visualViewport?.addEventListener('scroll', resize)
    this.cleanups.push(() => window.visualViewport?.removeEventListener('scroll', resize))
    const focusin = (event: FocusEvent) => {
      if (!this.expanded || this.handsetHost.dataset.fullscreen !== 'true') return
      const target = event.target instanceof HTMLElement ? event.target : null
      const opensKeyboard = target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target?.isContentEditable
        || (target instanceof HTMLInputElement && !['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color', 'file', 'hidden', 'image'].includes(target.type))
      if (!target || !opensKeyboard) return
      this.resizeExpanded()
      window.setTimeout(() => {
        if (!this.expanded || !target.isConnected || document.activeElement !== target) return
        this.resizeExpanded()
        // Pinned message inputs are already placed above the keyboard by resizeExpanded.
        // Native scrolling here can move the phone or its host page after a reply rerender.
        if (!target.closest('.lp-compose-stack,.lp-instagram-dm-compose')) target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }, 60)
    }
    this.shell.addEventListener('focusin', focusin)
    this.cleanups.push(() => this.shell.removeEventListener('focusin', focusin))
    const keydown = (event: KeyboardEvent) => {
      if (!this.expanded) return
      if (event.key === 'Escape') {
        if (this.currentApp !== 'home') this.back()
        else if (!this.leaveLauncher()) this.close()
        return
      }
      if (event.key !== 'Tab') return
      const focusable = [...this.shell.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')]
        .filter((node) => !node.hidden && node.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable.at(-1)!
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', keydown)
    this.cleanups.push(() => window.removeEventListener('keydown', keydown))
    this.installComposerReferenceBridge()
    void this.ensureWidget()
  }

  private async ensureWidget(): Promise<void> {
    if (this.widget) return
    try {
      const granted = await this.ctx.permissions.getGranted()
      if (!granted.includes('ui_panels')) return
      if (this.destroyed) return
      const initialPosition = resolveLauncherPosition(this.preferences.launcherPosition, this.launcherViewport())
      this.widget = this.ctx.ui.createFloatWidget({
        width: LAUNCHER_SIZE,
        height: LAUNCHER_SIZE,
        initialPosition,
        snapToEdge: true,
        tooltip: 'Pocket',
        chromeless: true,
        resizable: false,
        aspectLock: PHONE_ASPECT,
        persistGeometry: false,
      } as any)
      this.widgetRoot = el('div', 'lumiphone-widget-root')
      this.widget.root.appendChild(this.widgetRoot)
      this.widgetRoot.append(this.launcher)
      this.cleanups.push(this.widget.onDragEnd(() => {
        this.suppressLauncherClick = true
        window.setTimeout(() => { this.suppressLauncherClick = false }, 180)
        this.persistLauncherPosition()
      }))
      this.launcher.hidden = false
      this.renderDrawerLanding()
    } catch {
      this.widget = null
      if (this.pocketEnabled) this.mountPhoneInDrawer()
    }
  }

  /** Float-widget handles report layout coordinates inside Lumiverse's zoom layer. */
  private launcherViewport(): { width: number; height: number } {
    if (this.ctx.ui.geometry?.layoutViewportSize) return this.ctx.ui.geometry.layoutViewportSize()
    const rawScale = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale'))
    const scale = Number.isFinite(rawScale) && rawScale > 0 ? rawScale : 1
    return { width: window.innerWidth / scale, height: window.innerHeight / scale }
  }

  private persistLauncherPosition(): void {
    if (!this.widget) return
    try {
      const position = this.widget.getPosition?.()
      if (!position || !Number.isFinite(position.x) || !Number.isFinite(position.y)) return
      const clamped = clampLauncherPosition(position.x, position.y, this.launcherViewport())
      const previous = this.preferences.launcherPosition
      if (previous && previous.x === clamped.x && previous.y === clamped.y) return
      this.updatePreferences({ ...this.preferences, launcherPosition: clamped })
    } catch { /* host may omit getPosition */ }
  }

  private applyLauncherPosition(): void {
    if (!this.widget || this.expanded) return
    try {
      const next = resolveLauncherPosition(this.preferences.launcherPosition, this.launcherViewport())
      const current = this.widget.getPosition?.()
      // Host moveTo publishes widget state even for identical coordinates.
      // Avoid feeding modal scroll-lock style changes back into host renders.
      if (current?.x === next.x && current.y === next.y) return
      this.widget.moveTo(next.x, next.y)
    } catch { /* host may omit moveTo */ }
  }

  private reclampLauncherPosition(): void {
    const width = window.innerWidth
    const active = document.activeElement
    const inputFocused = active instanceof HTMLInputElement
      || active instanceof HTMLTextAreaElement
      || (active instanceof HTMLElement && active.isContentEditable)
    // Ignore transient height resizes from the mobile virtual keyboard while typing.
    if (inputFocused && width === this.lastLauncherWindowWidth) return
    this.lastLauncherWindowWidth = width
    this.applyLauncherPosition()
  }

  private navigatePortal(view: PocketPortalView): void {
    this.portalView = view
    if (view !== 'freeform') this.freeformRequest = ''
    if (view === 'devices' && this.freeformSession) {
      this.resetPocketSession()
      this.freeformSession = null
      this.refresh()
    }
    if (view === 'freeform' || view==='sessions') this.loadFreeformDirectory()
    this.renderDrawerLanding()
    this.drawer.root.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }

  private loadFreeformDirectory(): void {
    this.freeformError = ''
    this.freeformListPreferenceRevision=this.settingsRevision
    this.freeformListRequest = this.send('lumiphone:freeform_list')
  }

  private resetPocketSession(): void {
    this.authoringSheetDismiss?.()
    this.conversationDeleteDismiss?.(); this.conversationDeleteDismiss = null; this.conversationDeleteRequest = ''; this.conversationSelectionMode = false; this.selectedConversationIds.clear()
    if (this.cameraBusy) this.send('lumiphone:camera_cancel', { requestId: this.cameraRequestId })
    this.setupModalDismiss?.()
    this.clearActivitySurfaces(true, true)
    this.hideComposerReferencePill()
    this.state = null; this.deviceOwnerActorId = ''; this.selectedConversationId = ''; this.selectedMessageId = ''
    this.currentApp = 'home'; this.router.reset({ app: 'home' }); this.settingsDraft = null;this.portraitRefreshRequest='';this.portraitRefreshStatus='';this.portraitChoices=[]
    this.contextPreview = null; this.personaPreview = null
    this.promptReview = null; this.promptReviewRequest = ''; this.promptReviewError = ''; this.promptSaveRequest = ''
    this.loreLogs=null; this.loreLogRequest=''
    this.operations.clear(); this.messageRequests.clear(); this.selectedSettingsSection = ''
    this.cameraBusy = false; this.cameraRequestId = ''; this.cameraPreview = ''; this.cameraReady = false
    this.npcDraft = null; this.previousNpcDraft = null
    this.actorProfileRequests.clear(); this.lorebookProgress.clear()
    this.galleryRequestId = ''; this.galleryLoading = false; this.gallery = { data: [], total: 0 }
    this.datingUI=newDatingUI();this.datingRequest='';this.datingProfileRequest='';this.pendingDatingPhoto='';this.personaPhotoDraft=null;this.communityRequests.clear();this.nativeUI=newNativeUI();this.stickerTrayConversationId='';this.attachmentMenuDispose?.();this.attachmentMenuDispose=null;this.nativeBusy={};this.nativeStatus={};this.nativeErrors={};this.nativeRequests.clear();this.pendingNativeSticker=null;this.spotifyTarget='';this.spotifyPlayerState=null;this.sharingDraft={sourceId:'',target:'',ids:[],caption:''}
    this.pendingRoute = null; this.pendingEventSuggestion = null; this.manualEventConversationId = ''; this.chatPhotoSelection = null; this.chatPhotoRequests.clear()
    this.cameraDraft = { scene: '', enhance: undefined }; this.cameraImageId = ''; this.cameraContactId = ''; this.cameraNpcDraft = null
    this.trackerMutationRequest = ''; this.trackerJevRequest = ''; this.jevWorking = false
    this.collectionRequest = ''; this.groupSaveRequest = ''; this.trackerSaveRequest = ''
    this.voicePlayer.stop()
    this.inlineVoicePlayer.stop()
    window.clearTimeout(this.notificationTimer); this.shell.querySelector('.lp-floating-notification')?.remove()
    this.render(false)
  }

  private openFreeform(sessionId?: string, personaId?: string, name?: string): void {
    this.freeformError = ''
    this.freeformRequest = this.send(sessionId ? 'lumiphone:freeform_open' : 'lumiphone:freeform_create', { sessionId, personaId, name })
    this.renderDrawerLanding()
  }

  private confirmFreeformCopy(): void {
    const target = this.ctx.getActiveChat()
    if (!target.chatId || !target.characterId) { this.showError('Create or open a roleplay chat in Lumiverse first.'); return }
    const modal = this.ctx.ui.showModal({ title: 'Start a chat from Freeform', width: 460, maxHeight: 440 })
    modal.root.classList.add('lp-media-viewer', 'pocket-freeform-confirm')
    const body = el('div', 'lp-settings-section')
    body.append(el('p', 'lp-copy', `Copy “${this.freeformSession?.name || 'this session'}” into the Pocket for your currently open roleplay chat? Your Freeform session stays separate. Existing Pocket data in that chat will be backed up before replacement.`))
    const keep = button('Keep base Pocket', 'lp-button lp-button-quiet'); keep.onclick = () => modal.dismiss()
    const override = button('Override with this Freeform session', 'lp-button')
    override.dataset.primary = 'true'
    override.onclick = () => { this.freeformCopyRequest = this.send('lumiphone:freeform_copy_to_chat', { targetChatId: target.chatId, override: true }); modal.dismiss() }
    body.append(keep, override); modal.root.append(body); keep.focus()
  }

  private confirmSessionDelete(sessionId:string):void {
    const session=this.freeformDirectory?.sessions.find(s=>s.id===sessionId)
    if(!session)return
    const modal=this.ctx.ui.showModal({title:`Delete session ${session.name}`,width:460,maxHeight:440})
    modal.root.classList.add('lp-media-viewer','pocket-freeform-confirm')
    const content=el('div','lp-settings-section');content.append(el('p','lp-copy',`Delete “${session.name}” and its Freeform phone history? This cannot be undone. Roleplay chats copied from it and shared Persona styling will remain available.`))
    const keep=button('Keep session','lp-button');keep.onclick=()=>modal.dismiss()
    const remove=button('Delete session','lp-button');remove.onclick=()=>{this.sessionManageError='';this.sessionManageRequest=this.send('lumiphone:freeform_delete',{sessionId});modal.dismiss();this.renderDrawerLanding()}
    content.append(keep,remove);modal.root.append(content);keep.focus()
  }

  private renderDrawerLanding(): void {
    if (this.portalView === 'home' || !this.pocketEnabled) {
      const restoreFocus = this.drawer.root.contains(document.activeElement) && document.activeElement?.getAttribute('role') === 'switch'
      const home = renderPocketPortal('home', view => this.navigatePortal(view), null, {
        enabled: this.pocketEnabled,
        saving: this.pocketPowerSaving,
        error: this.pocketPowerError,
        toggle: () => this.togglePocket(),
      })
      this.drawer.root.replaceChildren(home)
      if (restoreFocus) home.querySelector<HTMLButtonElement>('[role="switch"]')?.focus({ preventScroll: true })
      return
    }
    const activeField = this.drawer.root.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.dataset.freeformField : undefined
    const selection = document.activeElement instanceof HTMLInputElement ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null
    this.drawer.root.replaceChildren()
    if(this.portalView==='sessions') {
      const manager=renderSessionManager(this.freeformDirectory,this.sessionNameDrafts,Boolean(this.sessionManageRequest),this.sessionManageError,{
        rename:(sessionId,name)=>{this.sessionManageError='';this.sessionManageRequest=this.send('lumiphone:freeform_rename',{sessionId,name});this.renderDrawerLanding()},
        remove:sessionId=>this.confirmSessionDelete(sessionId),
        refresh:()=>{this.loadFreeformDirectory();this.renderDrawerLanding()},
      },this.sessionManagerFilter)
      this.drawer.root.append(renderPocketPortal('sessions',view=>this.navigatePortal(view),manager))
      if(activeField){const field=this.drawer.root.querySelector<HTMLInputElement>(`[data-freeform-field="${activeField}"]`);field?.focus({preventScroll:true});if(field instanceof HTMLInputElement && selection?.[0]!=null && selection[1]!=null)field.setSelectionRange(selection[0],selection[1])}
      return
    }
    if (this.portalView === 'freeform') {
      const lock = renderFreeformLock(this.freeformDirectory, this.freeformDraft, Boolean(this.freeformRequest), this.freeformError, {
        login: session => this.openFreeform(session.id), create: (personaId, name) => this.openFreeform(undefined, personaId, name),
        refresh: () => { this.loadFreeformDirectory(); this.renderDrawerLanding() },
      })
      const isolate=el('label','lp-row'),suppress=el('input');suppress.type='checkbox';suppress.checked=this.preferences.suppressRoleplayTools;suppress.addEventListener('change',()=>this.updatePreferences({...this.preferences,suppressRoleplayTools:suppress.checked}));isolate.append(suppress,el('span','','Suppress Pocket tools in roleplay'));lock.append(isolate,el('p','lp-copy','Keeps Freeform phone actions available while disabling Pocket tools and automatic phone context in roleplay chats. Applies across roleplay chats until unchecked.'));
      const manage=button('Manage sessions','pocket-portal-text-action');manage.onclick=()=>this.navigatePortal('sessions');lock.append(manage)
      this.drawer.root.append(renderPocketPortal('freeform', view => this.navigatePortal(view), lock))
      if (activeField) {
        const field = this.drawer.root.querySelector<HTMLInputElement>(`[data-freeform-field="${activeField}"]`)
        field?.focus({ preventScroll: true })
        if (field instanceof HTMLInputElement && selection?.[0] != null && selection[1] != null) field.setSelectionRange(selection[0], selection[1])
      }
      return
    }
    const card = el('div', 'lumiphone-device-switcher')
    const logo = el('div', 'lumiphone-device-mark')
    logo.innerHTML = PHONE_ICON
    const title = el('h2', 'lumiphone-device-title', 'Pocket devices')
    const copy = el('p', 'lumiphone-device-copy', 'Switch devices without changing your roleplay Persona.')
    const header = el('div', 'lumiphone-device-heading'); header.append(logo, title)
    card.append(header, copy)

    if (this.state) {
      const personaId = pocketPersonaActorId(this.state)
      const selected = this.currentDeviceOwnerActorId() || personaId
      const list = renderDevicePicker(datingDisplayState(this.state), selected,
        actorId => pocketDeviceKey(this.state!.chatId, this.state!.characterId, actorId),
        (actorId, route) => {
          if (this.cameraBusy) this.send('lumiphone:camera_cancel', { requestId: this.cameraRequestId })
          this.cameraRequestId = ''; this.cameraBusy = false; this.cameraReady = false; this.cameraPreview = ''; this.cameraContactId = ''; this.cameraNpcDraft = null
          this.deviceOwnerActorId = actorId
          this.syncSurfaceIdentity()
          this.selectedConversationId = ''
          this.selectedMessageId = ''
          this.currentApp = 'home'
          this.router.reset({ app: 'home' })
          this.updateBadge()
          this.renderDrawerLanding()
          this.announceView()
          if (this.widget) this.open()
          else this.mountPhoneInDrawer()
          if (route) this.openPocket(route)
        })
      card.appendChild(list)
    } else {
      card.appendChild(el('p', 'lumiphone-drawer-copy', 'Pocket is still loading this chat.'))
    }

    if(this.portraitChoices.length){
      const chooser=el('section','lumiphone-portrait-choices');chooser.setAttribute('aria-label','Choose Persona portrait')
      chooser.append(el('h3','lumiphone-device-title','Choose the portrait to use'),el('p','lumiphone-device-copy','These are Lumiverse Personas, separate from saved Pocket phone profiles. Compare the pictures and details.'))
      const portraits=el('div','lumiphone-portrait-grid');chooser.append(portraits)
      for(const persona of this.portraitChoices){
        const choice=button('','lumiphone-portrait-option');choice.setAttribute('aria-label','Use portrait from '+persona.name+' ('+persona.id+')')
        if(persona.avatarUrl){const image=el('img','lumiphone-portrait-preview');image.src=persona.avatarUrl;image.alt='';choice.append(image)}
        const copy=el('span','lumiphone-portrait-details');copy.append(el('strong','',persona.name),el('small','',persona.description||'No description'),el('small','',persona.id));choice.append(copy)
        choice.onclick=()=>{this.portraitChoices=[];this.portraitRefreshRequest=this.send('lumiphone:refresh_persona_portrait',{personaId:persona.id,deviceOwnerActorId:pocketPersonaActorId(this.state!)});this.renderDrawerLanding()};portraits.append(choice)
      }
      const cancel=button('Cancel portrait selection','lumiphone-device-access');cancel.onclick=()=>{this.portraitChoices=[];this.renderDrawerLanding();this.drawer.root.querySelector<HTMLButtonElement>('[data-refresh-persona-portrait]')?.focus()};chooser.append(cancel);card.append(chooser)
    }
    const actions = el('div', 'lumiphone-device-footer')
    if(this.state){
      const refresh=button(this.portraitRefreshRequest?'Refreshing portrait…':'Refresh Persona portrait','lumiphone-device-access');refresh.dataset.refreshPersonaPortrait='true';refresh.disabled=Boolean(this.portraitRefreshRequest)
      refresh.onclick=()=>{this.portraitRefreshStatus='';this.portraitRefreshRequest=this.send('lumiphone:refresh_persona_portrait',{deviceOwnerActorId:pocketPersonaActorId(this.state!)});this.renderDrawerLanding()}
      actions.append(refresh)
      if(this.portraitRefreshStatus){const status=el('p','lumiphone-device-copy lumiphone-portrait-status',this.portraitRefreshStatus);status.setAttribute('role','status');actions.append(status)}
    }
    const permission = button('Manage access', 'lumiphone-device-access')
    permission.addEventListener('click', () => this.requestPermissions())
    actions.append(permission)
    const restore = button('Show launcher', 'lumiphone-device-access')
    restore.addEventListener('click', async () => {
      await this.ensureWidget()
      this.widget?.setVisible(true)
      if (!this.expanded) this.launcher.hidden = false
    })
    actions.append(restore)
    if (this.state && !this.state.setup.initialized) {
      const resume = button('Set up Pocket', 'lumiphone-device-access')
      resume.addEventListener('click', () => this.showFirstChatSetup(true))
      actions.append(resume)
    }
    card.appendChild(actions)
    this.drawer.root.appendChild(renderPocketPortal(this.portalView, view => this.navigatePortal(view), card))
  }

  private ensureDockPanel(): SpindleDockPanelHandle | null {
    if (this.dockPanel && this.dockSide !== this.preferences.desktopDockSide) this.releaseDockPanel()
    if (this.dockPanel) return this.dockPanel
    try {
      const dockOptions = {
        edge: this.preferences.desktopDockSide, title: 'Pocket', size: desktopDockSize(this.preferences.handsetScale) + this.preferences.desktopPhoneOffset,
        minSize: 292, maxSize: 620, resizable: false, startCollapsed: true,
        chromeless: true, centerContent: true, respectRequestedEdge: true,
      }
      this.dockPanel = this.ctx.ui.requestDockPanel(dockOptions)
      this.dockSide = this.preferences.desktopDockSide
      this.dockVisibilityCleanup = this.dockPanel.onVisibilityChange((visible) => {
        if (!visible && this.expanded && !calculatePhoneSurface(this.preferences.handsetScale).fullscreen) {
          this.expanded = false
          this.shell.hidden = true
          this.launcher.hidden = false
        }
      })
      return this.dockPanel
    } catch {
      this.dockPanel = null
      return null
    }
  }

  private releaseDockPanel(): void {
    try { this.dockVisibilityCleanup?.() } catch { /* best effort */ }
    this.dockVisibilityCleanup = null
    this.dockFocusObserver?.disconnect()
    this.dockFocusObserver = null
    try { this.dockPanel?.destroy() } catch { /* host may already have closed it */ }
    this.dockPanel = null
    this.dockSide = null
  }

  private ensureMobileWidget(): SpindleFloatWidgetHandle | null {
    if (this.mobileWidget) return this.mobileWidget
    try {
      const viewport = currentViewport()
      this.mobileWidget = this.ctx.ui.createFloatWidget({
        width: viewport.width, height: viewport.height, initialPosition: { x: 0, y: 0 },
        fullscreen: true, chromeless: true, snapToEdge: false, persistGeometry: false,
        touchScrollMode: resolvePocketTouchScrollMode(this.preferences.nativeTouchScrollMode),
      } as any)
      applyPocketTouchScroll(this.mobileWidget, this.preferences.nativeTouchScrollMode)
      this.mobileWidget.setVisible(false)
      return this.mobileWidget
    } catch {
      this.mobileWidget = null
      return null
    }
  }

  private mountInteractiveSurface(): boolean {
    const geometry = calculatePhoneSurface(this.preferences.handsetScale)
    if (geometry.fullscreen) {
      this.releaseDockPanel()
      const mobile = this.ensureMobileWidget()
      if (!mobile) return false
      if (this.handsetHost.parentElement !== mobile.root) mobile.root.replaceChildren(this.handsetHost)
      if (this.shell.parentElement !== this.handsetHost) this.handsetHost.replaceChildren(this.shell)
      this.handsetHost.style.paddingInline = ''; this.handsetHost.style.boxSizing = ''
      this.handsetHost.dataset.fullscreen = 'true'
      applyMobilePhoneSurface(mobile, 1)
      applyVisualViewportSurface(this.handsetHost, pixels => {
        if (this.ctx.ui.geometry) return this.ctx.ui.geometry.toLayoutPx(pixels)
        const scale = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lumiverse-ui-scale'))
        return pixels / (Number.isFinite(scale) && scale > 0 ? scale : 1)
      })
      if (!mobile.isVisible()) mobile.setVisible(true)
      return true
    }
    if (this.mobileWidget) {
      this.mobileWidget.setFullscreen(false)
      this.mobileWidget.setVisible(false)
    }
    const panel = this.ensureDockPanel()
    if (!panel) return false
    if (this.handsetHost.parentElement !== panel.root) panel.root.replaceChildren(this.handsetHost)
    if (this.shell.parentElement !== this.handsetHost) this.handsetHost.replaceChildren(this.shell)
    this.handsetHost.dataset.fullscreen = 'false'
    clearVisualViewportSurface(this.handsetHost)
    if ('setSize' in panel && typeof panel.setSize === 'function') {
      panel.setSize(desktopDockSize(this.preferences.handsetScale) + this.preferences.desktopPhoneOffset)
    }
    panel.expand()
    const desktop = calculatePhoneSurface(this.preferences.handsetScale, currentViewport(), false)
    this.handsetHost.style.boxSizing = 'content-box'
    this.handsetHost.style.paddingInline = this.preferences.desktopDockSide === 'left' ? `${this.preferences.desktopPhoneOffset}px 0` : `0 ${this.preferences.desktopPhoneOffset}px`
    this.handsetHost.style.width = `${desktop.width}px`
    this.handsetHost.style.height = `${desktop.height}px`
    return true
  }

  private mountPhoneInDrawer(): void {
    if (this.widget && (this.dockPanel || this.mobileWidget)) return
    this.drawer.root.replaceChildren()
    const host = this.handsetHost
    const viewport = currentViewport()
    const geometry = calculatePhoneSurface(this.preferences.handsetScale, { width: Math.min(viewport.width, 620), height: Math.max(320, viewport.height - 130) }, false)
    host.style.width = geometry.fullscreen ? '100%' : `${geometry.width}px`
    host.style.height = geometry.fullscreen ? 'calc(100dvh - 110px)' : `${geometry.height}px`
    host.style.aspectRatio = String(PHONE_ASPECT)
    host.dataset.fullscreen = 'false'
    this.drawer.root.appendChild(host)
    host.replaceChildren(this.shell)
    this.launcher.hidden = true
    this.shell.hidden = false
    this.expanded = true
    this.render(true)
  }

  private async requestPermissions(): Promise<void> {
    try {
      await this.ctx.permissions.request([
        'ui_panels', 'chats', 'chat_mutation', 'characters', 'personas', 'world_books', 'generation', 'tools', 'interceptor', 'images', 'image_gen', 'push_notification',
      ], { reason: 'Pocket uses these permissions for its launcher and handset, per-chat character state, generated text messages, user-requested scene contact sync, model actions, gallery, camera, and optional push notifications.' })
      await this.ensureWidget()
      this.refresh()
    } catch (error) {
      this.showError(error instanceof Error ? error.message : String(error))
    }
  }

  private installSwipeDismiss(target: HTMLElement): void {
    let startX = 0
    let startY = 0
    let active = false
    target.addEventListener('pointerdown', (event) => {
      if ((event.target as Element | null)?.closest('button,input,select,textarea,a')) return
      startX = event.clientX
      startY = event.clientY
      active = true
    })
    target.addEventListener('pointerup', (event) => {
      if (!active) return
      active = false
      const dx = event.clientX - startX
      const dy = event.clientY - startY
      const dismissLeft = dx < -64 && Math.abs(dx) > Math.abs(dy) * 1.35
      const dismissUp = dy < -64 && Math.abs(dy) > Math.abs(dx) * 1.35
      if (dismissLeft || dismissUp) this.close()
    })
    target.addEventListener('pointercancel', () => { active = false })
  }

  private installNotificationPull(target: HTMLElement): void {
    let startY = 0
    let active = false
    target.addEventListener('pointerdown', (event) => {
      if ((event.target as Element | null)?.closest('button,input,select,textarea,a')) return
      startY = event.clientY
      active = true
    })
    target.addEventListener('pointerup', (event) => {
      if (!active) return
      active = false
      if (event.clientY - startY > 52) this.openPocket({ app: 'notifications' })
    })
    target.addEventListener('pointercancel', () => { active = false })
  }

  private tickClock(): void {
    const timer = window.setInterval(() => {
      this.clock.textContent = formatTime(new Date())
    }, 30_000)
    this.cleanups.push(() => window.clearInterval(timer))
  }

  private activeContext(): { chatId: string | null; characterId: string | null } {
    if (this.freeformSession) return { chatId: this.freeformSession.id, characterId: '_none' }
    const active = this.ctx.getActiveChat()
    return {
      chatId: active.chatId || this.state?.chatId || null,
      characterId: active.characterId || this.state?.characterId || null,
    }
  }

  private currentDeviceOwnerActorId(): string {
    if (!this.state) return this.deviceOwnerActorId
    return this.deviceOwnerActorId || pocketPersonaActorId(this.state)
  }

  private deviceIdentity(): PocketDeviceIdentity {
    const context = this.activeContext()
    const chatId = String(this.state?.chatId || context.chatId || '_lobby')
    const characterId = String(this.state?.characterId || context.characterId || '_none')
    const deviceOwnerActorId = this.currentDeviceOwnerActorId() || '_unassigned'
    const personaActorId = this.state ? pocketPersonaActorId(this.state) : ''
    const role: PocketDeviceIdentity['role'] = personaActorId && deviceOwnerActorId === personaActorId ? 'persona' : 'actor'
    return {
      key: pocketDeviceKey(chatId, characterId, deviceOwnerActorId),
      chatId, characterId, deviceOwnerActorId, role,
      inspection: role !== 'persona',
      surfaceId: this.surfaceId,
    }
  }

  private syncSurfaceIdentity(): PocketDeviceIdentity {
    const identity = this.deviceIdentity()
    for (const node of [this.shell, this.handsetHost]) {
      node.dataset.pocketSurface = identity.surfaceId
      node.dataset.pocketDeviceKey = identity.key
      node.dataset.pocketChatId = identity.chatId
      node.dataset.pocketCharacterId = identity.characterId
      node.dataset.pocketDeviceOwner = identity.deviceOwnerActorId
      node.dataset.pocketDeviceRole = identity.role
      node.dataset.pocketInspection = String(identity.inspection)
    }
    return identity
  }

  private send(type: string, payload: Record<string, unknown> = {}): string {
    const context = this.activeContext()
    const id = String(payload.requestId || requestId())
    if (type === 'lumiphone:generate_pocket_persona') this.operations.set(id, { task: 'persona-profile', requestId: id, phase: 'generating', message: 'Enriching phone profile…' })
    if (type === 'lumiphone:cancel_persona_generation') {
      const operation = this.operations.get(String(payload.operationRequestId || ''))
      if (operation) this.recordOperationProgress({ ...operation, phase: 'error', message: 'Enrichment stopped. You can retry whenever you’re ready.' })
    }
    this.ctx.sendToBackend({ type, requestId: id, chatId: context.chatId, characterId: context.characterId, deviceOwnerActorId: this.currentDeviceOwnerActorId(), ...payload })
    return id
  }

  private togglePocket(): void {
    if (this.pocketPowerSaving) return
    this.pocketPowerSaving = true
    this.pocketPowerError = ''
    this.pocketPowerRequest = requestId('pocket_power')
    this.renderDrawerLanding()
    this.send('lumiphone:set_enabled', { requestId: this.pocketPowerRequest, enabled: !this.pocketEnabled })
  }

  private applyPocketPower(enabled: boolean): void {
    if (this.pocketEnabled === enabled) return
    this.pocketEnabled = enabled
    this.launcher.dataset.pocketOff = String(!enabled)
    const label = enabled ? 'Open Pocket' : 'Pocket is off. Open Pocket settings'
    this.launcher.title = label
    this.launcher.setAttribute('aria-label', label)
    if (enabled) this.refresh()
    else {
      this.portalView = 'home'
      this.pendingRoute = null
      this.setupModalDismiss?.()
      if (this.expanded) this.close()
      this.clearActivitySurfaces(true, true)
      this.hideComposerReferencePill()
    }
    this.updateBadge()
  }

  private refresh(): void {
    if (this.pocketEnabled) this.send('lumiphone:get_state')
  }

  private announceView(): void {
    if (!this.pocketEnabled) return
    this.send('lumiphone:view_state', { open: this.expanded, route: this.router.current })
  }

  /**
   * Pocket references are already chat-scoped backend state. This bridge only
   * reflects that state in Lumiverse's native chat_composer_above mount; it
   * never creates a second attachment lifecycle.
   */
  private activeComposerReference() {
    if (!this.state) return null
    const active = this.ctx.getActiveChat()
    if (active.chatId && this.state.chatId !== active.chatId) return null
    if (active.characterId && this.state.characterId !== active.characterId) return null
    return [...(this.state.references || [])].reverse().find((reference) =>
      reference.status === 'armed' || reference.status === 'injected' || reference.status === 'failed'
    ) || null
  }

  private findHostComposerAboveMount(): HTMLElement | null {
    const candidates = [...document.querySelectorAll<HTMLElement>(
      '[data-spindle-mount="chat_composer_above"]',
    )].filter((node) => !node.closest('.lumiphone-widget-root,.lumiphone-drawer'))

    const active = this.ctx.getActiveChat()
    if (active.chatId) {
      const expectedScope = `chat:${active.chatId}:composer-above`
      const exact = candidates.find((node) => node.dataset.spindleScope === expectedScope)
      if (exact) return exact
    }

    return candidates.find((node) => node.isConnected) || candidates[0] || null
  }

  private installComposerReferenceBridge(): void {
    // Pocket's frontend contract harness runs in JSDOM without host-level browser observers/RAF.
    // The composer bridge is only meaningful in the real Lumiverse browser surface, so fail closed here.
    if (typeof MutationObserver === 'undefined' || typeof window.requestAnimationFrame !== 'function') return

    const pill = el('div', 'pocket-composer-reference')
    pill.hidden = true
    pill.setAttribute('role', 'group')
    pill.setAttribute('aria-label', 'Attached Pocket reference')

    const open = button('', 'pocket-composer-reference-open')
    open.type = 'button'
    open.title = 'Open attached Pocket reference'

    const mark = el('span', 'pocket-composer-reference-mark')
    mark.innerHTML = PHONE_ICON

    const copy = el('span', 'pocket-composer-reference-copy')
    const meta = el('span', 'pocket-composer-reference-meta')
    const source = el('span', 'pocket-composer-reference-source', 'Pocket attached')
    const separator = el('span', 'pocket-composer-reference-separator', '·')
    const conversation = el('span', 'pocket-composer-reference-conversation')
    const count = el('span', 'pocket-composer-reference-count')
    count.hidden = true
    const preview = el('span', 'pocket-composer-reference-preview')
    meta.append(source, separator, conversation, count)
    copy.append(meta, preview)
    open.append(mark, copy)

    const clear = button('×', 'pocket-composer-reference-clear')
    clear.type = 'button'
    clear.title = 'Clear Pocket reference'
    clear.setAttribute('aria-label', 'Clear Pocket reference')

    pill.append(open, clear)
    this.composerReferencePill = pill

    open.addEventListener('click', () => {
      const reference = this.activeComposerReference()
      if (!reference) return
      const messageId = reference.messages.at(-1)?.messageId
      if(reference.sourceApp==='sharing'&&reference.capture){const modal=this.ctx.ui.showModal({title:'Attached app excerpt',width:480,maxHeight:740});this.applyShareAppearance(modal.root);modal.root.append(renderLumistryCapture(reference.capture));return}
      this.openPocket({ app: 'messages', conversationId: reference.conversationId, messageId })
    })

    clear.addEventListener('click', (event) => {
      event.stopPropagation()
      const reference = this.activeComposerReference()
      if (!reference || reference.status === 'injected') return
      this.send('lumiphone:cancel_reference', { referenceId: reference.id })
    })

    const schedule = () => this.scheduleComposerReferenceSync()
    const selector = '[data-spindle-mount="chat_composer_above"]'
    const mutationObserver = new MutationObserver(records => {
      if (records.some(record => {
        if (record.type === 'attributes') {
          return record.target === pill.parentElement || (record.target as Element).matches(selector)
        }
        return Array.from(record.addedNodes).some(node => containsSelector(node, selector)) ||
          Array.from(record.removedNodes).some(node => node === pill || containsSelector(node, selector))
      })) schedule()
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-spindle-mount', 'data-spindle-scope'] })

    this.cleanups.push(() => {
      mutationObserver.disconnect()
      if (this.composerSyncFrame) window.cancelAnimationFrame(this.composerSyncFrame)
      this.composerSyncFrame = 0
      pill.remove()
      if (this.composerReferencePill === pill) this.composerReferencePill = null
    })

    schedule()
  }

  private scheduleComposerReferenceSync(): void {
    if (this.destroyed || this.composerSyncFrame) return
    this.composerSyncFrame = window.requestAnimationFrame(() => {
      this.composerSyncFrame = 0
      this.syncComposerReferencePill()
    })
  }

  private hideComposerReferencePill(): void {
    if (!this.composerReferencePill) return
    this.composerReferencePill.hidden = true
    this.lastComposerReferenceId = ''
  }

  private syncComposerReferencePill(): void {
    if (!this.pocketEnabled) return
    const pill = this.composerReferencePill
    if (!pill) return

    const reference = this.activeComposerReference()
    const mount = this.findHostComposerAboveMount()

    if (!reference || !mount || !mount.isConnected) {
      this.hideComposerReferencePill()
      return
    }

    if (pill.parentElement !== mount) mount.appendChild(pill)

    const status = pill.querySelector<HTMLSpanElement>('.pocket-composer-reference-source')
    const conversation = pill.querySelector<HTMLSpanElement>('.pocket-composer-reference-conversation')
    const count = pill.querySelector<HTMLSpanElement>('.pocket-composer-reference-count')
    const preview = pill.querySelector<HTMLSpanElement>('.pocket-composer-reference-preview')
    const open = pill.querySelector<HTMLButtonElement>('.pocket-composer-reference-open')
    const clear = pill.querySelector<HTMLButtonElement>('.pocket-composer-reference-clear')

    const message = reference.messages.at(-1)
    const messageText = message?.text?.replace(/\s+/g, ' ').trim() || ''
    const conversationTitle = reference.conversationTitle
      || (reference.conversationKind === 'group' ? 'Group chat' : 'Conversation')
    const fallback = `${reference.messages.length} message${reference.messages.length === 1 ? '' : 's'}`

    const statusLabel = reference.status === 'injected'
      ? 'Pocket applying'
      : reference.status === 'failed'
        ? 'Pocket attach failed'
        : 'Pocket attached'

    if (status) status.textContent = statusLabel
    if (conversation) conversation.textContent = conversationTitle
    if (count) {
      const messageCount = reference.messages.length
      count.hidden = messageCount <= 1
      count.textContent = messageCount > 1 ? `${messageCount} ${reference.sourceApp==='sharing'?'items':'msgs'}` : ''
      count.title = messageCount > 1 ? `${messageCount} Pocket ${reference.sourceApp==='sharing'?'items':'messages'} attached` : ''
      count.setAttribute('aria-label', count.title || 'One Pocket message attached')
    }

    if (preview) {
      if (messageText) {
        const speaker = reference.conversationKind === 'group' && message?.senderName
          ? `${message.senderName} — `
          : ''
        preview.textContent = `${speaker}“${messageText}”`
      } else {
        preview.textContent = fallback
      }
    }

    if (open) open.setAttribute('aria-label', `Open attached Pocket reference from ${conversationTitle}`)
    if (clear) {
      clear.hidden = reference.status === 'injected'
      clear.disabled = reference.status === 'injected'
    }

    pill.dataset.status = reference.status
    pill.style.setProperty('--pocket-reference-accent', this.preferences.colors.accent)
    pill.hidden = false

    if (this.lastComposerReferenceId !== reference.id && !this.preferences.reducedMotion) {
      pill.animate([
        { opacity: .25, transform: 'translateY(3px) scale(.995)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ], { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' })
    }
    this.lastComposerReferenceId = reference.id
  }

  private settleSocialRequest(requestId: string): { key: string; ui?: SocialSession } | null {
    const key = this.socialRequests.get(requestId)
    if (!key) return null
    this.socialRequests.delete(requestId); this.socialRequestModes.delete(requestId)
    this.settledSocialRequests.add(requestId)
    if (this.settledSocialRequests.size > 100) this.settledSocialRequests.delete(this.settledSocialRequests.values().next().value!)
    const ui = this.socialSessions.get(key)
    const next = [...this.socialRequests].reverse().find(([, pendingKey]) => pendingKey === key)?.[0]
    if (ui && ui.pending !== next) {
      ui.pending = next; ui.refreshing = Boolean(next && this.socialRequestModes.has(next))
      if (next) ui.status = this.socialRequestModes.get(next) === 'reply' ? 'Waiting for a reply…' : ui.refreshing ? 'Finding new posts in your world…' : 'Saving…'
    }
    return { key, ui }
  }

  private onBackend(payload: BackendPayload): void {
    if (this.pocketPowerRequest && payload.requestId === this.pocketPowerRequest) {
      this.pocketPowerRequest = ''
      this.pocketPowerSaving = false
      if (payload.type === 'lumiphone:enabled') this.applyPocketPower(payload.enabled === true)
      if (payload.type === 'lumiphone:error') this.pocketPowerError = 'Could not update Pocket. Try again.'
      this.renderDrawerLanding()
      return
    }
    if (!this.pocketEnabled) return
    if(this.portraitRefreshRequest && payload.requestId===this.portraitRefreshRequest && payload.type==='lumiphone:persona_portrait_choices'){
      this.portraitRefreshRequest='';this.portraitChoices=payload.personas||[];this.portraitRefreshStatus='';this.renderDrawerLanding()
      this.drawer.root.querySelector<HTMLButtonElement>('.lumiphone-portrait-choices button')?.focus();return
    }
    if(this.portraitRefreshRequest&&this.portraitRefreshRequest===payload.requestId&&['lumiphone:persona_portrait_refreshed','lumiphone:error'].includes(payload.type)){
      this.portraitRefreshRequest='';this.portraitRefreshStatus=payload.error||'Persona portrait refreshed.';this.renderDrawerLanding()
      if(document.activeElement===document.body)this.drawer.root.querySelector<HTMLButtonElement>('[data-refresh-persona-portrait]')?.focus({preventScroll:true})
      return
    }
    const nativeRequest=this.nativeRequests.get(payload.requestId)
    if(nativeRequest&&['lumiphone:native_result','lumiphone:error','lumiphone:camera_progress','lumiphone:camera_done'].includes(payload.type)){
      const {app,context,action,done}=nativeRequest
      if(payload.type==='lumiphone:camera_done')return
      if(payload.type==='lumiphone:camera_progress'){if(this.nativeBusy[app]===payload.requestId){this.nativeStatus[app]=payload.message||payload.phase||'Making an image…';if(app==='stickers'){const current=this.nativeUI.stickerProgress||{};this.nativeUI.stickerProgress={url:payload.imageDataUrl||current.url,step:payload.step??current.step,totalSteps:payload.totalSteps??current.totalSteps}}if(this.currentApp===app){
          const frame=this.screen.querySelector<HTMLElement>('.st-generation-preview')
          if(app==='stickers'&&frame){
            const progress=this.nativeUI.stickerProgress
            if(progress?.url){let image=frame.querySelector('img');if(!image){image=el('img');image.alt='Sticker generation preview';frame.querySelector('.na-icon')?.remove();frame.prepend(image)}image.src=progress.url}
            const caption=frame.querySelector('figcaption');if(caption)caption.textContent=this.nativeStatus[app]||''
            if(progress?.totalSteps){let meter=frame.querySelector('progress');if(!meter){meter=el('progress');meter.setAttribute('aria-label','Sticker generation progress');frame.append(meter)}meter.max=progress.totalSteps;meter.value=progress.step||0}
            const strip=this.screen.querySelector('.na-progress');if(strip?.firstChild?.nodeType===Node.TEXT_NODE)strip.firstChild.textContent=this.nativeStatus[app]||''
          }else this.render(false)
        }}return}
      this.nativeRequests.delete(payload.requestId)
      if(this.nativeBusy[app]!==payload.requestId)return
      delete this.nativeBusy[app]
      if(context!==JSON.stringify(this.activeContext()))return
      this.nativeErrors[app]=payload.type==='lumiphone:error'?payload.error:''
      this.nativeStatus[app]=payload.type==='lumiphone:error'?'':action==='cancel'?'Request stopped.':'Done.'
      if(payload.privateBrowser)this.nativeUI.privateBrowser=payload.privateBrowser
      if(payload.suggestions)this.nativeUI.suggestions=payload.suggestions
      if(app==='stickers'){
        this.nativeUI.stickerProgress=undefined
        if(payload.stickerPreview){const p=payload.stickerPreview;this.nativeUI.stickerPreview=p;this.nativeUI.panels.stickers='review';Object.assign(this.nativeUI.drafts,{'review-sticker-name':p.name,'review-sticker-description':p.description,'review-sticker-caption':p.caption,'review-sticker-pack':p.packId||'mine'})}
        else if(payload.type!=='lumiphone:error'&&['accept','discard','cancel'].includes(action))this.nativeUI.stickerPreview=undefined
      }
      if(payload.type!=='lumiphone:error')done?.()
      if(this.currentApp===app||app==='stickers'&&this.stickerTrayConversationId)this.render(false)
      return
    }
    const communityRequest=this.communityRequests.get(payload.requestId)
    if(communityRequest && ['lumiphone:spotify_preview','lumiphone:spotify_sent','lumiphone:share_sent','lumiphone:persona_photo_sent','lumiphone:reference_armed','lumiphone:lorebook_contact_books','lumiphone:lorebook_contact_entries','lumiphone:lorebook_contacts_drafts','lumiphone:lorebook_contacts_saved','lumiphone:conversations_deleted','lumiphone:error'].includes(payload.type)){this.communityRequests.delete(payload.requestId);communityRequest(payload);return}
    if(payload.type==='lumiphone:error' && [this.datingRequest,this.datingProfileRequest].includes(payload.requestId)){
      if(payload.requestId===this.datingProfileRequest){this.datingUI.profileBusy=false;this.datingUI.profileError=payload.error;this.datingProfileRequest=''}else{this.datingUI.busy=false;this.datingUI.error=payload.error;this.datingRequest=''}
      if(this.currentApp==='dating')this.render(false);return
    }
    const photoRequest=this.chatPhotoRequests.get(payload.requestId)
    if(photoRequest && payload.type==='lumiphone:camera_progress'){photoRequest(payload);return}
    if(photoRequest && ['lumiphone:chat_photo_ready','lumiphone:chat_photo_sent','lumiphone:error','lumiphone:camera_cancelled'].includes(payload.type)){
      this.chatPhotoRequests.delete(payload.requestId);photoRequest(payload);return
    }
    if (this.handleSocialImage(payload)) return
    const dmRequest = this.socialDmRequests.get(payload.requestId)
    if (dmRequest && ['lumiphone:social_dm_sent', 'lumiphone:social_dm_done', 'lumiphone:social_dm_error', 'lumiphone:error'].includes(payload.type)) {
      const ui = this.socialSessions.get(dmRequest.key)
      if (ui) {
        const selected = ui.dmOpen && ui.dmAccountId === dmRequest.accountId
        if (payload.type === 'lumiphone:social_dm_sent') { if (ui.dmDrafts) delete ui.dmDrafts[dmRequest.accountId]; if (selected) { if (payload.threadId) ui.dmThreadId = payload.threadId; ui.dmDraft = ''; ui.dmError = undefined } }
        else { ui.dmBusy = false; if (selected) ui.dmError = payload.error || undefined; this.socialDmRequests.delete(payload.requestId) }
      }
      this.refreshSocialImageView(dmRequest.key); return
    }
    if (payload.type === 'lumiphone:social_gifs' || (payload.type === 'lumiphone:error' && this.socialGifRequests.has(payload.requestId))) {
      const job = this.socialGifRequests.get(payload.requestId); if (!job) return; clearTimeout(job.timer); this.socialGifRequests.delete(payload.requestId)
      if (payload.error) job.reject(new Error(payload.error)); else job.resolve((Array.isArray(payload.gifs) ? payload.gifs : []).map(socialGif).filter((gif:SocialGif|undefined):gif is SocialGif => Boolean(gif)))
      return
    }
    if (payload.type === 'lumiphone:social_started' && isSocialApp(payload.app)) {
      if (!this.state || payload.chatId !== this.state.chatId || payload.characterId !== this.state.characterId) return
      const key = `${pocketDeviceKey(payload.chatId, payload.characterId, payload.owner)}:${payload.app}`
      const ui = this.socialSessions.get(key) || {}; this.socialSessions.set(key, ui)
      ui.pending = payload.requestId; ui.refreshing = true; ui.status = payload.mode === 'reply' ? 'Waiting for a reply…' : 'Finding new posts in your world…'; ui.error = undefined
      this.socialRequests.set(payload.requestId, key); this.socialRequestModes.set(payload.requestId, payload.mode === 'reply' ? 'reply' : 'refresh'); this.refreshSocialImageView(key); return
    }
    if (payload.type === 'lumiphone:social_reply_error' || payload.type === 'lumiphone:social_error') {
      const settled = this.settleSocialRequest(payload.requestId)
      if (!settled) return
      const { key, ui } = settled
      if (ui && !ui.pending) ui.error = payload.error || 'The reply did not arrive. Your comment is saved.'
      this.refreshSocialImageView(key); return
    }
    if (!payload || typeof payload !== 'object' || typeof payload.type !== 'string') return
    if((payload.type==='lumiphone:freeform_deleted' || payload.type==='lumiphone:freeform_renamed') && payload.requestId===this.sessionManageRequest) {
      this.sessionManageRequest='';this.sessionNameDrafts.delete(payload.sessionId);this.sessionManageError=payload.warning || '';this.sessionManageFocus=true
      if(payload.type==='lumiphone:freeform_deleted' && this.freeformSession?.id===payload.sessionId) {
        this.cameraBusy=false;this.resetPocketSession();this.freeformSession=null;this.close();this.portalView=payload.warning?'sessions':'freeform';this.refresh()
      }
      this.freeformDirectory=null;this.loadFreeformDirectory();this.renderDrawerLanding()
      return
    }
    if (payload.type === 'lumiphone:lore_log' && payload.requestId === this.loreLogRequest) {
      const active=this.activeContext()
      if(payload.chatId!==active.chatId || payload.characterId!==active.characterId)return
      this.loreLogs=payload.entries;this.loreLogRequest=''
      if(this.currentApp==='settings' && this.selectedSettingsSection==='lore-log')this.render(false)
      return
    }
    if (payload.type === 'lumiphone:image_diagnostics' && (!this.imageDiagnosticsRequest || payload.requestId === this.imageDiagnosticsRequest)) {
      this.imageDiagnostics = Array.isArray(payload.entries) ? payload.entries : []
      this.imageDiagnosticsRequest = ''
      if (this.currentApp === 'settings' && this.selectedSettingsSection === 'image-diagnostics') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:freeform_directory' && payload.requestId === this.freeformListRequest) {
      this.freeformListRequest = ''; this.freeformDirectory = payload.directory; this.freeformError = ''
      if(this.settingsRevision===this.freeformListPreferenceRevision&&typeof payload.suppressRoleplayTools==='boolean')this.preferences.suppressRoleplayTools=payload.suppressRoleplayTools
      this.renderDrawerLanding()
      if(this.sessionManageFocus){this.sessionManageFocus=false;this.drawer.root.querySelector<HTMLElement>('h2')?.focus({preventScroll:true})}
      return
    }
    if (payload.type === 'lumiphone:freeform_ambient_changed' && payload.session) {
      if (this.freeformSession?.id === payload.session.id) this.freeformSession = payload.session
      this.freeformDirectory = null
      if (this.currentApp === 'settings' && this.selectedSettingsSection === 'freeform') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:freeform_opened' && payload.requestId === this.freeformRequest) {
      this.resetPocketSession()
      this.freeformSession = payload.session
      this.freeformDraft.sessionId = payload.session.id; this.freeformDraft.personaId = payload.session.personaId
      this.freeformRequest = ''; this.freeformDraft.name = ''
      this.loadFreeformDirectory()
      return
    }
    if (payload.type === 'lumiphone:freeform_copied' && payload.requestId === this.freeformCopyRequest) {
      this.freeformCopyRequest = ''
      if (this.ctx.getActiveChat().chatId === payload.chatId) {
        this.resetPocketSession()
        this.freeformSession = null
        this.freeformRequest = ''; this.freeformListRequest = ''
        this.portalView = 'devices'
        this.renderDrawerLanding()
        this.refresh()
      }
      this.showFeedback(payload.backupPath ? 'Copied into the current chat. Its previous Pocket was backed up. Freeform stays separate.' : 'Copied into the current chat. Freeform stays separate.')
      return
    }
    if (payload.type === 'lumiphone:dating_result') {
      const active=this.activeContext()
      const profileResult = payload.requestId === this.datingProfileRequest
      const completedAction = profileResult ? this.datingProfileAction : this.datingLastAction
      if((payload.requestId!==this.datingRequest && !profileResult) || payload.chatId!==active.chatId || payload.characterId!==active.characterId || (payload.ownerActorId&&payload.ownerActorId!==this.state?.pocketPersonaActorId))return
      if(payload.phase==='working'){if(profileResult)this.datingUI.profileStatus=payload.message||(completedAction==='world'?'Reading world evidence…':'Creating profiles…');else this.datingUI.status=payload.message||'Working…'}
      else if(payload.phase==='exchange')this.datingExchangeId=payload.conversationId
      else {
        if(profileResult){this.datingUI.profileBusy=false;this.datingUI.profileStatus=payload.message||(completedAction==='world'?'World reading complete':'Profile generation complete');this.datingProfileRequest=''}else this.datingUI.busy=false
        if(['tools_tone','tools_restore_tone'].includes(completedAction))this.datingUI.moodReview=undefined
        if(['self_draft','draft','edit_draft'].includes(payload.phase)){this.datingUI.pendingProfile=payload.draft;this.datingUI.pendingProfileKind=payload.phase;this.datingUI.profileStatus='Profile draft ready to review'}
        if(payload.phase==='diagnostics_export'&&payload.bundle?.schema==='lumistry-diagnostics-1'){
          const url=URL.createObjectURL(new Blob([JSON.stringify(payload.bundle,null,2)],{type:'application/json'}));
          const a=document.createElement('a');a.href=url;a.download='lumistry-diagnostics.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
          this.datingUI.status='Lumistry diagnostics downloaded.';
        }
        if(['setup_draft','setup_preset_draft'].includes(payload.phase)){this.datingUI.setup=payload.draft;if(!payload.refreshed)this.datingUI.setupGroups=undefined;if(payload.phase==='setup_preset_draft')this.datingUI.settingsPage='setup';this.datingUI.status=payload.message;}
        if(payload.phase==='setup_presets'){this.datingUI.setupPresets=payload.entries;this.datingUI.setupDeleteId=undefined;this.datingUI.status=payload.message;}
        if(payload.phase==='setup_applied'||payload.phase==='setup_section_saved'){this.datingUI.moodReview=undefined;this.datingUI.setup=payload.draft||this.datingUI.setup;this.datingUI.settingsPage='home';this.datingUI.directBaseline=undefined;if(this.state)acknowledgeSetupSettings(this.datingUI,datingFor(this.state),payload.phase==='setup_applied'?(payload.groups||[]):[payload.group],payload.phase==='setup_section_saved');this.datingUI.status=payload.message;}
        if(payload.phase==='saved_profiles'){this.datingUI.savedProfiles=payload.entries;this.datingUI.savedProfileDeleteId=undefined;if(typeof payload.selectedId==='string')this.datingUI.savedProfileId=payload.selectedId;this.datingUI.status=payload.message||'Saved dating profiles loaded.';}
        if(payload.phase==='saved_self_draft'){this.datingUI.editor=payload.draft;this.datingUI.selfBaseline=undefined;this.datingUI.selfEditing=true;this.datingUI.tab='self';this.datingUI.savedProfileId=payload.entry.id;this.datingUI.savedProfileName=payload.entry.name;this.datingUI.status=payload.message;}
        if(payload.phase==='archive')this.datingUI.authoringArchive=payload.archive
        if(payload.phase==='profile_authoring' && this.expanded && this.currentApp==='dating') {
          this.authoringSheetDismiss?.()
          this.authoringSheetDismiss=showPocketSheet(this.screen,'Private authoring inspector',profileAuthoringSources(payload.authoring,payload.voiceLab),{onDismiss:()=>{this.authoringSheetDismiss=undefined}})?.dismiss
        }
        if(payload.phase==='draft_authoring' && this.expanded && this.currentApp==='dating') {
          this.authoringSheetDismiss?.()
          this.authoringSheetDismiss=showPocketSheet(this.screen,'Saved draft authoring',el('pre','lumistry-authoring-source',payload.text),{onDismiss:()=>{this.authoringSheetDismiss=undefined}})?.dismiss
        }
        if(payload.phase==='repair_evidence' && payload.evidence?.schema==='lumistry-replay-1') {
          const url=URL.createObjectURL(new Blob([JSON.stringify(payload.evidence,null,2)],{type:'application/json'}))
          const a=document.createElement('a');a.href=url;a.download=`lumistry-private-repair-${payload.evidence.slotId}.json`;a.click()
          window.setTimeout(()=>URL.revokeObjectURL(url),1_000)
          this.datingUI.status='Private repair evidence downloaded.'
        }
        if(payload.phase==='relationship_sources'){
          const content=el('section','lp-stack');for(const source of payload.sources||[]){const row=el('article','lp-card');row.append(el('strong','',source.channel==='dating'?'Dating chat':'Authorized ordinary DM'),el('p','lp-copy',source.text));content.append(row);}
          if(payload.unavailable)content.append(el('p','lp-copy','Some supporting messages are no longer available on the selected branch. No hidden or edited source was substituted.'));
          showPocketSheet(this.screen.querySelector<HTMLElement>('button')||this.screen,'Supporting messages',content);
        }
        if(payload.phase==='diagnostics_preview')this.datingUI.supportExport=payload.bundle
        if(payload.phase==='world_sources'){this.datingUI.worldSources=payload.sources;this.datingUI.worldSourceIds=payload.sources.filter((s:any)=>s.selected).map((s:any)=>s.id);this.datingUI.worldSourceWarnings=payload.warnings;}
        if(payload.phase==='world'){this.datingUI.worldReview=payload.review;this.datingUI.world=payload.worldFields;this.datingUI.worldContext=payload.worldContext}
        if(payload.phase==='done') {
          if(completedAction==='self_preferences'){this.datingUI.preferenceDraft=undefined;this.datingUI.preferenceLeave=undefined;this.datingUI.selfPage=undefined;this.datingUI.status='Preferences saved.';}
          if(completedAction==='self'){this.datingUI.selfBaseline=undefined;this.datingUI.selfPage=undefined;}

          if(completedAction==='self' || completedAction==='accept' || completedAction==='edit'){if(completedAction==='self'){this.datingUI.savedProfileDiff=this.datingUI.profileDiffPending;this.datingUI.profileDiffPending=undefined;}this.datingUI.draft=undefined;this.datingUI.editor=undefined;this.datingUI.selfEditing=false;if(completedAction==='self')this.datingUI.tab='self';if(completedAction==='accept')this.datingUI.tab='discover'}
          if(completedAction==='generation_settings'){this.datingUI.worldSettingsBaseline=undefined;this.datingUI.worldGuideDraft=undefined;this.datingUI.worldContextDraft=undefined;this.datingUI.populationWorldDraft=undefined;this.datingUI.worldFieldsDraft=undefined;}
          if(completedAction==='filters'&&this.state){acknowledgeFilterSave(this.datingUI,datingFor(this.state).filters,filterScopeKey(this.state.chatId,this.state.characterId,this.state.pocketPersonaActorId),true)}
          if(completedAction==='world_accept'){if(this.state)acknowledgeWorldReview(this.datingUI,datingFor(this.state));this.datingUI.filterDraft=undefined;this.datingUI.world=undefined;this.datingUI.worldReview=undefined;this.datingUI.worldGuideDraft=undefined;this.datingUI.worldContextDraft=undefined;this.datingUI.populationWorldDraft=undefined;this.datingUI.worldFieldsDraft=undefined;this.datingUI.worldSettingsBaseline=undefined;this.datingUI.tab='discover'}
          if(!profileResult)this.datingUI.photoTarget=undefined
        }
      }
      if(this.currentApp==='dating'){this.render(false)}
      return
    }

    if (payload.type === 'lumiphone:state' && payload.state) {
      const active = this.freeformSession ? { chatId: this.freeformSession.id, characterId: '_none' } : this.ctx.getActiveChat()
      if (!this.freeformSession && isFreeformChat(payload.state.chatId)) return
      if (active.chatId && payload.state.chatId !== active.chatId) return
      if (active.characterId && payload.state.characterId !== active.characterId) return
      const previousUnread = this.unreadCount()
      if (payload.reason === 'host_swipe') this.clearActivitySurfaces(true)
      if (this.state && (this.state.chatId !== payload.state.chatId || this.state.characterId !== payload.state.characterId)) {
        this.trackerMutationRequest = ''; this.trackerJevRequest = ''; this.jevWorking = false
        this.collectionRequest = ''
        this.conversationDeleteDismiss?.(); this.conversationSelectionMode = false; this.selectedConversationIds.clear()
        this.cameraDraft = { scene: '', enhance: undefined }
        this.cameraPreview = ''; this.cameraProgress = ''; this.cameraBusy = false; this.cameraRequestId = ''; this.cameraContactId = ''; this.cameraReady = false
        this.cameraImageId = ''; this.cameraNpcDraft = null; this.cameraOptions = { purpose: 'scene', aspect: '', connectionId: '', model: '' }; this.cameraFocus = { x: 50, y: 50 }
        this.npcDraft = null; this.previousNpcDraft = null
      }
      this.state = payload.state as PhoneState
      if (payload.freeformSession) this.freeformSession = payload.freeformSession
      const personaDeviceId = pocketPersonaActorId(this.state)
      const availableDeviceIds = new Set([personaDeviceId, ...this.state.conversations.flatMap((conversation) => conversationDeviceActorIds(this.state!, conversation))])
      if (!this.deviceOwnerActorId || !availableDeviceIds.has(this.deviceOwnerActorId)) this.deviceOwnerActorId = personaDeviceId
      this.syncSurfaceIdentity()
      this.npcBank = Array.isArray(payload.npcBank?.entries) ? payload.npcBank.entries as PocketNpcBankEntry[] : []
      this.identityProfiles = Array.isArray(payload.identityProfiles) ? payload.identityProfiles : []
      this.npcBankGroups = Array.isArray(payload.npcBank?.groups) ? payload.npcBank.groups as PocketContactGroup[] : []
      for (const conversationId of this.manualMessageOverrides) {
        const conversation = this.state.conversations.find((entry) => entry.id === conversationId)
        if (!conversation || conversation.availability.state !== 'local') this.manualMessageOverrides.delete(conversationId)
      }
      this.jevKeyConfigured = payload.jevKeyConfigured === true
      const setupSourceUnchanged = payload.reason === 'preferences'
        && payload.preferences?.generationMode === this.preferences.generationMode
        && payload.preferences?.sidecarConnectionId === this.preferences.sidecarConnectionId
      const previousDockSide = this.preferences.desktopDockSide
      const savedRevision=payload.reason==='preferences'?this.settingsSaveRevisions.get(payload.requestId):undefined
      const staleSave=savedRevision!==undefined && savedRevision<this.settingsRevision
      if(!staleSave)this.preferences = normalizePreferences(payload.preferences || this.preferences)
      applyPocketTouchScroll(this.mobileWidget, this.preferences.nativeTouchScrollMode)
      this.applyLauncherPosition()
      if (!staleSave && ['import','reset_preferences','preferences','appearance_scope'].includes(payload.reason)) {
        // Mounted controls retain this draft; replacing it leaves later swatches editing an old palette.
        if(this.settingsDraft)Object.assign(this.settingsDraft,structuredClone(this.preferences))
        else this.settingsDraft=structuredClone(this.preferences)
      }
      if (previousDockSide !== this.preferences.desktopDockSide) this.resizeExpanded()
      this.caps = payload.capabilities || this.caps
      this.swarmProfile = payload.swarmProfile || this.swarmProfile
      this.generation = payload.generation || this.generation
      if(payload.conversationWallpapers)this.conversationWallpapers=payload.conversationWallpapers
      if (payload.resolvedWallpapers) this.resolvedWallpapers = payload.resolvedWallpapers as PocketResolvedWallpapers
      if ('activePersona' in payload) this.activePersona = payload.activePersona || null
      if (this.setupModalOpen && this.setupModalBody) {
        if (this.state.setup.initialized) this.setupModalDismiss?.()
        else if (!this.setupPersonaEditing && !setupSourceUnchanged) this.renderFirstChatSetupBody()
      }
      this.knownActivities.clear()
      for (const activity of this.state.activities || []) {
        this.knownActivities.set(activity.id, activity)
        this.provisionalActivities.delete(activity.id)
      }
      this.pruneInactiveActivitySurfaces()
      for (const activity of this.state.activities || []) this.queueActivityReceipt(activity, false)
      this.sweepActivityReceipts()
      this.applyAppearance()
      this.syncComposerReferencePill()
      this.updateBadge()
      this.renderDrawerLanding()
      this.announceView()
      if (payload.open) this.open()
      const pending = this.pendingRoute
      this.pendingRoute = null
      if (pending) this.openPocket(pending)
      else if (this.expanded && this.currentApp === 'settings' && payload.reason === 'appearance_scope') {
        const focus=this.screen.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.dataset.appearanceScope : undefined
        this.render(false)
        if(focus)this.screen.querySelector<HTMLElement>(`[data-appearance-scope="${focus}"]`)?.focus({preventScroll:true})
      }
      else if (this.expanded && this.currentApp === 'settings') this.updateSettingsDiagnostics()
      else if (this.expanded && payload.reason !== 'identity_profile_saved' && !this.screen.querySelector('[data-pocket-event-editor]')) this.render(false)
      if (this.unreadCount() > previousUnread && !this.expanded) this.launcher.animate([
        { transform: 'scale(1)' }, { transform: 'scale(1.13) rotate(-4deg)' }, { transform: 'scale(1)' },
      ], { duration: 420, easing: 'ease-out' })
      return
    }
    if (payload.type === 'lumiphone:social_done') {
      const settled = this.settleSocialRequest(payload.requestId)
      if (!settled) return
      const { key, ui } = settled
      if (ui) {
        if (payload.app === 'discord' && (payload.action === 'post' || payload.action === 'reply')) ui.discordBottom = true
        if (!ui.pending) { ui.refreshing = false; ui.error = undefined; ui.status = payload.action === 'cancel' ? 'Stopped. Your saved feed is unchanged.' : payload.action === 'refresh' ? `${payload.count || 0} new posts. All caught up for now.` : payload.action === 'reply' ? 'New reply.' : 'Saved.' }
        if (payload.action === 'post' || payload.action === 'reblog') { ui.draft = ''; ui.title = ''; ui.photo = ''; ui.tags = ''; ui.gif = undefined; ui.imageId = undefined; ui.imagePreview = undefined; ui.photoPrompt = ''; ui.imageProgress = undefined; ui.replyTo = undefined; ui.reblogOf = undefined; ui.photosOpen = false; ui.mediaOpen = false; ui.composing = false; ui.focusComposer = payload.app === 'discord'; ui.focusStart = payload.app !== 'discord' }
        if (payload.action === 'participant' && payload.participantSource === 'manual' && payload.serverId && ui.personDrafts) delete ui.personDrafts[payload.serverId]
        if (payload.action === 'profile') { if (ui.usernameEdit) ui.usernameFocus = 'button'; ui.profileEdit = false; ui.bioDraft = undefined; ui.usernameEdit = false; ui.usernameDraft = undefined }
        if (payload.action === 'server' && !payload.serverId) { ui.serverImage = undefined; ui.serverName = ''; ui.serverTopic = ''; ui.serverChannels = ''; ui.serverOpen = false; ui.peopleOpen = false; ui.serverId = this.state?.social?.servers.filter(server => server.memberActorIds.includes(this.currentDeviceOwnerActorId())).at(-1)?.id; ui.channelId = undefined }
      }
      if (isSocialApp(this.currentApp) && key === `${this.deviceIdentity().key}:${this.currentApp}` && this.expanded) this.render(false)
      return
    }
    if (payload.type === 'lumiphone:app_install_done') {
      const key = this.storeSaves.get(payload.requestId)
      if (!key) return
      this.storeSaves.delete(payload.requestId)
      const ui = this.storeSessions.get(key)
      if (ui) { ui.pending = false; ui.error = undefined }
      const home = this.launcherSessions.get(key)
      if (home?.draft) home.draft.installedApps = pocketInstalledApps(normalizeLauncherLayout(payload.layout))
      if (key === this.deviceIdentity().key && this.expanded) {
        this.render(false)
        this.focusStoreApp(ui?.focusApp)
      }
      return
    }
    if (payload.type === 'lumiphone:launcher_saved') {
      const key = this.launcherSaves.get(payload.requestId)
      if (!key) return
      this.launcherSaves.delete(payload.requestId)
      const ui = this.launcherSessions.get(key)
      if (ui) { ui.pending = false; ui.draft = undefined; ui.selected = undefined; ui.selectedItem = undefined; ui.placingSlot = undefined; ui.folderId = undefined; ui.widgetPicker = false; ui.drawer = false; ui.error = undefined }
      if (key === this.deviceIdentity().key && this.currentApp === 'home' && this.expanded) {
        this.render(false)
        this.screen.querySelector<HTMLElement>('[aria-label="Edit home screen"]')?.focus({ preventScroll: true })
      }
      return
    }
    if (payload.type === 'lumiphone:jev_status') {
      const context = this.activeContext()
      if (payload.chatId !== context.chatId || payload.characterId !== context.characterId) return
      this.jevWorking = payload.status === 'working'
      if (!this.jevWorking) this.trackerJevRequest = ''
      if (this.currentApp === 'trackers') this.render(false)
      this.showFeedback(String(payload.message || 'Tracker evaluation updated.'), payload.status === 'error')
      return
    }
    if (payload.type === 'lumiphone:reconciliation_status') {
      if (this.freeformSession) return
      if (!this.preferences.showReconciliationStatus) return
      window.clearTimeout(this.syncIndicatorTimer)
      const status = String(payload.status || '')
      this.syncIndicator.dataset.status = status
      if (status === 'working') {
        this.syncIndicator.textContent = 'Pocket syncing…'
        this.syncIndicator.title = 'Pocket is reconciling roleplay state.'
        this.syncIndicator.hidden = false
        this.launcher.dataset.sync = 'working'
      } else if (status === 'complete') {
        const domains = Array.isArray(payload.domains) ? payload.domains.filter(Boolean).join(', ') : ''
        this.syncIndicator.textContent = domains ? `Synced · ${domains}` : 'Pocket synced'
        this.syncIndicator.title = domains ? `Pocket synced: ${domains}` : 'Pocket synced.'
        this.syncIndicator.hidden = false
        this.launcher.dataset.sync = 'complete'
        this.syncIndicatorTimer = window.setTimeout(() => { this.syncIndicator.hidden = true; delete this.launcher.dataset.sync }, 1800)
      } else {
        const detail = payload.error ? String(payload.error).slice(0, 240) : ''
        this.syncIndicator.textContent = 'Pocket sync issue'
        this.syncIndicator.title = detail || 'Pocket could not reconcile roleplay state.'
        this.syncIndicator.hidden = false
        this.launcher.dataset.sync = 'error'
        this.syncIndicatorTimer = window.setTimeout(() => { this.syncIndicator.hidden = true; delete this.launcher.dataset.sync }, 5000)
      }
      return
    }
    if (payload.type === 'lumiphone:debug_prompt') {
      this.showOutgoingPromptResult(payload)
      return
    }
    if (payload.type === 'lumiphone:provisional_activity' && payload.activity && payload.origin) {
      const activity = payload.activity as PocketActivity
      const origin = payload.origin as PocketTurnCandidateOrigin
      const active = this.activeContext()
      if (activity.scope.chatId !== active.chatId || activity.scope.characterId !== active.characterId || origin.chatId !== active.chatId) return
      this.provisionalActivities.set(activity.id, { activity, origin })
      this.mountInlineArtifacts()
      return
    }
    if (payload.type === 'lumiphone:candidate_activity_discard' && Array.isArray(payload.activityIds)) {
      for (const rawId of payload.activityIds) {
        const activityId = typeof rawId === 'string' ? rawId : ''
        if (!activityId) continue
        this.provisionalActivities.delete(activityId)
        if (this.knownActivities.has(activityId)) continue
        for (const host of this.inlineHosts(activityId)) {
          host.replaceChildren()
          host.hidden = true
          delete host.dataset.pocketMounted
          delete host.dataset.pocketActivityId
        }
        const fallback = this.injectedActivities.get(activityId)
        if (fallback) {
          this.ctx.dom.uninject(fallback)
          this.injectedActivities.delete(activityId)
        }
        this.pendingActivities.delete(activityId)
      }
      return
    }
    if (payload.type === 'lumiphone:activity' && payload.activity) {
      this.knownActivities.set((payload.activity as PocketActivity).id, payload.activity as PocketActivity)
      this.queueActivityReceipt(payload.activity as PocketActivity)
      return
    }
    if (payload.type === 'lumiphone:notification' && payload.notification) {
      if (this.freeformSession && !this.state?.notifications.some(n => n.id === payload.notification.id)) return
      this.showIncomingNotification(payload.notification as PhoneNotification)
      return
    }
    if (payload.type === 'lumiphone:generation_status' && payload.run) {
      const history = (this.generation?.history || this.preferences.generationHistory || []).filter((entry) => entry.requestId !== payload.run.requestId)
      history.push(payload.run)
      this.preferences.generationHistory = history.slice(-24)
      if (this.generation) this.generation.history = this.preferences.generationHistory
      if (this.currentApp === 'settings') this.updateSettingsDiagnostics()
      if (this.setupModalOpen && this.setupModalBody && !this.setupPersonaEditing) this.renderFirstChatSetupBody()
      return
    }
    if (payload.type === 'lumiphone:prompt_review') {
      if (!this.promptReviewRequest || payload.requestId !== this.promptReviewRequest) return
      this.promptReviewRequest = ''; this.promptReviewError = ''; this.promptReview = payload.review as PocketPromptReview
      if (this.currentApp === 'settings') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:action_done' && this.promptSaveRequest && payload.requestId === this.promptSaveRequest) {
      this.promptSaveRequest = ''
      this.promptDrafts.delete(`${this.state!.chatId}:${this.state!.characterId}`)
      this.promptReview = null
      if (this.currentApp === 'settings') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:context_preview' && payload.diagnostics) {
      this.contextPreview = payload.diagnostics as PocketContextDiagnostics
      if (this.currentApp === 'settings') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:action_done' && payload.requestId === this.trackerMutationRequest) {
      this.trackerMutationRequest = ''
      if (this.selectedTrackerId === '__settings') this.trackerDrafts.delete(`${this.state!.chatId}:${this.state!.characterId}:__settings`)
      if (this.currentApp === 'trackers') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:action_done' && payload.result?.trackerId && payload.requestId === this.trackerSaveRequest) {
      this.trackerDrafts.delete(this.trackerSaveDraftKey)
      this.trackerSaveRequest = ''
      if (this.currentApp === 'trackers' && this.selectedTrackerView === 'config') this.openPocket(this.router.settle({ app: 'trackers', trackerId: String(payload.result.trackerId), view: 'detail' }), false)
      return
    }
    if (payload.type === 'lumiphone:pocket_persona_preview' && payload.persona) {
      if (this.settledOperationRequests.has(payload.requestId)) return
      this.personaPreview = payload.persona as ChatPocketPersona
      if (this.setupModalOpen && this.setupPersonaEditing) this.renderFirstChatPersonaEditor()
      else if (this.currentApp === 'settings') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:identity_profile_saved') {
      refreshIdentityProfileControls(this.screen, this.identityProfiles)
      if (this.setupModalBody) refreshIdentityProfileControls(this.setupModalBody, this.identityProfiles)
      return
    }
    if (payload.type === 'lumiphone:identity_profile_applied') {
      this.personaPreview = null
      if (this.setupModalOpen) this.setupPersonaEditing ? this.renderFirstChatPersonaEditor() : this.renderFirstChatSetupBody()
      else if (this.expanded) this.render(false)
      return
    }
    if (payload.type === 'lumiphone:pocket_persona_saved') {
      this.personaPreview = null
      if (this.setupModalOpen && this.setupPersonaEditing) {
        this.setupPersonaEditing = false
        this.renderFirstChatSetupBody()
      }
      return
    }
    if (payload.type === 'lumiphone:operation_progress' && payload.requestId) {
      this.lorebookProgress.get(payload.requestId)?.({ phase: payload.phase, message: payload.message || 'Working…', completedEntries: payload.completedEntries, totalEntries: payload.totalEntries })
      const operation: PocketOperationProgress = {
        task: payload.task, requestId: payload.requestId, phase: payload.phase,
        message: payload.message || 'Working…',
      }
      this.recordOperationProgress(operation)
      return
    }
    if (payload.type === 'lumiphone:capabilities') {
      this.caps = payload.capabilities
      if (!this.caps?.panels && this.widget) {
        try { this.widget.destroy() } catch { /* host may already have closed it */ }
        this.widget = null
        this.widgetRoot = null
        this.expanded = false
        this.renderDrawerLanding()
      } else {
        void this.ensureWidget()
      }
      if (this.currentApp === 'settings') this.updateSettingsDiagnostics()
      return
    }
    if (payload.type === 'lumiphone:collection_done') {
      if (payload.requestId === this.collectionRequest) {
        this.collectionRequest = ''
        this.collectionDrafts.delete(this.collectionRequestKey)
        this.openPocket(this.router.settle({ app: 'contacts', view: payload.view || 'groups' }), false)
      }
      this.showFeedback(payload.message || 'Contacts updated.')
      return
    }
    if (payload.type === 'lumiphone:gallery') {
      if (payload.scope && payload.scope !== this.galleryScope) return
      if (payload.requestId && payload.requestId !== this.galleryRequestId) return
      this.galleryLoading = false
      this.gallery = { data: payload.data || [], total: Number(payload.total) || 0, offset: Number(payload.offset) || 0, limit: Number(payload.limit) || GALLERY_PAGE_SIZE }
      if (this.currentApp === 'gallery' || isSocialApp(this.currentApp)) this.render(false)
      return
    }
    if (payload.type === 'lumiphone:gallery_action_done' && payload.requestId) {
      const pending = this.galleryActionButtons.get(payload.requestId)
      if (pending) {
        pending.button.disabled = false
        pending.button.textContent = '✓ Done'
        window.setTimeout(() => { pending.button.textContent = pending.idle }, 1_400)
        this.galleryActionButtons.delete(payload.requestId)
        if (pending.feedback) pending.feedback.textContent = payload.message || 'Saved.'
        pending.complete?.()
      }
      if (payload.action === 'delete' && payload.imageId === this.selectedGalleryImageId) this.selectedGalleryImageId = ''
      this.showFeedback(payload.message || 'Gallery action complete.')
      return
    }
    if (payload.type === 'lumiphone:contact_sources') {
      this.contactSources = Array.isArray(payload.sources) ? payload.sources : []
      this.contactSourcesRequested = true
      if (this.currentApp === 'contacts') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:contact_draft' && payload.draft) {
      if (this.state && ((payload.chatId && payload.chatId !== this.state.chatId) || (payload.characterId && payload.characterId !== this.state.characterId))) return
      this.operations.delete(payload.requestId)
      this.settledOperationRequests.add(payload.requestId)
      if (this.settledOperationRequests.size > 100) this.settledOperationRequests.delete(this.settledOperationRequests.values().next().value!)
      if (this.npcDraft) this.previousNpcDraft = structuredClone(this.npcDraft)
      this.npcDraft = structuredClone(payload.draft as PocketContactDraft)
      if (this.currentApp === 'contacts') {
        if (this.selectedContactView === 'quick-gen') this.render(false)
        else this.openPocket({ app: 'contacts', view: 'import' }, false)
      }
      return
    }
    if (payload.type === 'lumiphone:reference_armed') {
      this.showFeedback('Conversation attached to your next roleplay turn.')
      return
    }
    if (payload.type === 'lumiphone:conversation_opened' && payload.conversationId) {
      if (payload.requestId === this.groupSaveRequest) {
        this.groupDrafts.delete(this.groupSaveDraftKey); this.groupSaveRequest = ''
        this.openPocket(this.router.settle({ app: 'messages', conversationId: payload.conversationId, view: 'thread' }), false)
      } else this.openPocket({ app: 'messages', conversationId: payload.conversationId, view: 'thread' })
      return
    }
    if ((payload.type === 'lumiphone:contact_created' || payload.type === 'lumiphone:contact_saved') && payload.contactId) {
      for (const key of this.contactFormDrafts.keys()) if (key.startsWith(`${this.state?.chatId}:${this.state?.characterId}:`)) this.contactFormDrafts.delete(key)
      if (payload.requestId === this.collectionRequest) this.collectionRequest = ''
      this.contactSourcesRequested = false
      const finishedDraft = Boolean(this.npcDraft) && ['quick-gen', 'draft', 'new'].includes(this.selectedContactView)
      this.npcDraft = null
      this.previousNpcDraft = null
      const settled = this.router.settle({ app: 'contacts', contactId: payload.contactId, view: 'detail' }, finishedDraft ? route => route.app === 'contacts' && ['quick-gen', 'draft', 'new'].includes(route.view || '') : undefined)
      this.openPocket(settled, false)
      return
    }
    if (payload.type === 'lumiphone:discovered_actor_promoted' && payload.contactId) {
      const origin = this.actorProfileRequests.get(payload.requestId)
      this.actorProfileRequests.delete(payload.requestId)
      if (!origin || origin.chatId !== this.state?.chatId || origin.characterId !== this.state?.characterId || origin.route !== JSON.stringify(this.router.current)) return
      this.openPocket({ app: 'contacts', contactId: payload.contactId, view: 'detail' })
      return
    }
    if (payload.type === 'lumiphone:npc_bank_saved') {
      this.showFeedback(`${payload.name || 'NPC'} saved to NPC Bank.`)
      return
    }
    if (payload.type === 'lumiphone:npc_bank_added' && payload.contactId) {
      if (payload.openConfig) this.openPocket({ app: 'contacts', contactId: payload.contactId, view: 'config' }, false)
      else this.showFeedback(`${payload.name || 'NPC'} added to this roleplay.`)
      return
    }
    if (payload.type === 'lumiphone:npc_bank_deleted') {
      this.showFeedback(`${payload.name || 'NPC'} removed from NPC Bank. Existing RP contacts were left untouched.`)
      return
    }
    if (payload.type === 'lumiphone:swarm_profile') {
      this.swarmProfile = payload.profile
      if (this.currentApp === 'settings') this.updateSettingsDiagnostics()
      else if (this.currentApp === 'camera') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:camera_progress') {
      if (payload.requestId !== this.cameraRequestId) return
      this.cameraBusy = true
      this.cameraProgress = (payload.message || (payload.phase === 'preview' ? 'Preview developing…' : 'Working…')) + (payload.totalSteps ? ` ${payload.step || 0}/${payload.totalSteps}` : '')
      if (payload.imageDataUrl) this.cameraPreview = payload.imageDataUrl
      if (payload.profile) this.swarmProfile = payload.profile
      if (this.currentApp === 'camera') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:message_progress') {
      const active = this.activeContext()
      if (payload.chatId !== active.chatId || payload.characterId !== active.characterId) return
      if (payload.phase === 'done') this.messageRequests.delete(payload.requestId)
      else this.messageRequests.set(payload.requestId, { conversationId: payload.conversationId, speakerContactId: payload.speakerContactId || payload.contactId, phase: payload.phase === 'checking' ? 'checking' : 'pending' })
      if (this.currentApp === 'messages') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:avatar_uploaded') {
      const pending = this.pendingAvatarDraft
      if (!pending || pending.requestId !== payload.requestId) return
      this.pendingAvatarDraft = null
      if (pending.draft && pending.draft === this.npcDraft) { pending.draft.avatarUrl = payload.imageUrl; pending.draft.avatarSource = { kind: 'asset', assetId: payload.imageId }; pending.draft.avatarFocus = { x: 50, y: 50 }; if (this.currentApp === 'camera' && this.cameraNpcDraft === pending.draft) this.back(); else this.render(false) }
      return
    }
    if (payload.type === 'lumiphone:camera_done') {
      if (payload.requestId !== this.cameraRequestId) return
      this.cameraBusy = false
      this.cameraProgress = 'Photo saved to Gallery'
      this.cameraPreview = payload.imageUrl || this.cameraPreview
      this.cameraReady = Boolean(payload.imageUrl)
      this.cameraImageId = payload.imageId || ''
      if (payload.imageId && payload.imageUrl && !this.cameraVariants.some(item => item.id === payload.imageId)) this.cameraVariants = [...this.cameraVariants, { id: payload.imageId, url: payload.imageUrl }].slice(-12)
      if (payload.profile) this.swarmProfile = payload.profile
      if (this.currentApp === 'camera') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:image_options') {
      this.imageConnections = payload.connections || []
      const imageSelect = this.screen.querySelector<HTMLSelectElement>('[data-pocket-image-connection]')
      if (imageSelect) { const selected = imageSelect.value; imageSelect.replaceChildren(new Option('Follow Lumiverse', ''), ...this.imageConnections.map(entry => new Option(entry.name, entry.id))); if (selected && !this.imageConnections.some(entry => entry.id === selected)) imageSelect.append(new Option('Saved connection', selected)); imageSelect.value = selected }
      if (this.currentApp === 'camera') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:camera_cancelled') {
      if (payload.requestId !== this.cameraRequestId) return
      this.cameraBusy = false
      this.cameraProgress = 'Cancelled'
      if (this.currentApp === 'camera') this.render(false)
      return
    }
    if (payload.type === 'lumiphone:export_data' && payload.data) {
      const blob = new Blob([JSON.stringify(payload.data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `pocket-${this.state?.chatId || 'backup'}.json`
      anchor.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      return
    }
    if (payload.type === 'lumiphone:error') {
      if (this.promptReviewRequest && payload.requestId === this.promptReviewRequest) {
        this.promptReviewRequest = ''; this.promptReviewError = payload.error || 'Could not load prompt review.'
        if (this.currentApp === 'settings') this.render(false)
        return
      }
      if (this.promptSaveRequest && payload.requestId === this.promptSaveRequest) { this.promptSaveRequest = ''; if (this.currentApp === 'settings') this.render(false) }
      this.actorProfileRequests.delete(payload.requestId)
      if(payload.requestId===this.sessionManageRequest){this.sessionManageRequest='';this.sessionManageError=payload.error || 'Could not update the session.';this.loadFreeformDirectory();this.renderDrawerLanding();return}
      if (payload.requestId === this.freeformRequest || payload.requestId === this.freeformListRequest) {
        this.freeformRequest = ''; this.freeformListRequest = ''; this.freeformError = payload.error || 'Could not open Freeform. Try again.'
        this.renderDrawerLanding(); return
      }
      if (payload.requestId === this.freeformCopyRequest) this.freeformCopyRequest = ''
      const social = this.settleSocialRequest(payload.requestId)
      if (social) {
        const { key: socialKey, ui } = social
        if (ui && !ui.pending) ui.error = payload.error || 'Could not update this feed. Try again.'
        if (isSocialApp(this.currentApp) && socialKey === `${this.deviceIdentity().key}:${this.currentApp}` && this.expanded) this.render(false)
        return
      }
      if (this.settledSocialRequests.has(payload.requestId)) return
      const storeKey = this.storeSaves.get(payload.requestId)
      if (storeKey) {
        this.storeSaves.delete(payload.requestId)
        const ui = this.storeSessions.get(storeKey)
        if (ui) { ui.pending = false; ui.error = payload.error || 'Could not update this app. Try again.' }
        if (storeKey === this.deviceIdentity().key && this.currentApp === 'appstore' && this.expanded) { this.render(false); this.focusStoreApp(ui?.focusApp) }
        return
      }
      const launcherKey = this.launcherSaves.get(payload.requestId)
      if (launcherKey) {
        this.launcherSaves.delete(payload.requestId)
        const ui = this.launcherSessions.get(launcherKey)
        if (ui) { ui.pending = false; ui.error = payload.error || 'Could not save the layout. Try again.' }
        if (launcherKey === this.deviceIdentity().key && this.currentApp === 'home' && this.expanded) this.render(false)
        return
      }
      if (payload.requestId === this.galleryRequestId) this.galleryLoading = false
      if (payload.requestId === this.trackerMutationRequest) this.trackerMutationRequest = ''
      if (payload.requestId === this.trackerJevRequest) { this.trackerJevRequest = ''; this.jevWorking = false }
      if (payload.requestId === this.collectionRequest) this.collectionRequest = ''
      if (payload.requestId === this.groupSaveRequest) this.groupSaveRequest = ''
      if (payload.requestId === this.trackerSaveRequest) this.trackerSaveRequest = ''
      if (payload.requestId === this.pendingAvatarDraft?.requestId) this.pendingAvatarDraft = null
      if (payload.requestId === this.cameraRequestId) { this.cameraBusy = false; this.cameraReady = false; this.cameraProgress = payload.error || 'Image generation failed. Try again.' }
      this.messageRequests.delete(payload.requestId)
      const operation = this.operations.get(payload.requestId)
      if (operation) this.recordOperationProgress({ ...operation, phase: 'error', message: payload.error || 'Operation failed' })
      const galleryAction = this.galleryActionButtons.get(payload.requestId)
      if (galleryAction) { galleryAction.button.disabled = false; galleryAction.button.textContent = galleryAction.idle; if (galleryAction.feedback) { galleryAction.feedback.setAttribute('role', 'alert'); galleryAction.feedback.textContent = payload.error || 'Could not save. Try again.' }; this.galleryActionButtons.delete(payload.requestId) }
      const identitySaveError = this.screen.querySelector('[data-identity-request="' + CSS.escape(payload.requestId) + '"]') || this.setupModalBody?.querySelector('[data-identity-request="' + CSS.escape(payload.requestId) + '"]')
      if (identitySaveError) {
        refreshIdentityProfileControls(this.screen, this.identityProfiles, true)
        if (this.setupModalBody) refreshIdentityProfileControls(this.setupModalBody, this.identityProfiles, true)
      }
      this.showError(payload.error || 'Pocket could not complete that action.')
      if (this.expanded && !identitySaveError) this.render(false)
    }
  }

  private unreadCount(): number {
    if (!this.state) return 0
    const owner = this.currentDeviceOwnerActorId() || pocketPersonaActorId(this.state)
    const notifications = this.state.notifications.filter((item) => !item.read && !item.dismissedAt && notificationBelongsToDevice(this.state!, owner, item.deviceOwnerActorId)).length
    const messages = this.state.conversations.reduce((sum, conversation) => sum + conversationUnreadForDevice(this.state!, conversation, owner), 0)
    return Math.min(999, Math.max(notifications, messages))
  }

  private updateBadge(): void {
    const unread = this.pocketEnabled ? this.unreadCount() : 0
    this.launcherBadge.hidden = unread === 0
    this.launcherBadge.textContent = unread > 99 ? '99+' : String(unread)
    this.drawer.setBadge(unread ? (unread > 99 ? '99+' : String(unread)) : null)
    const owner = this.state ? this.currentDeviceOwnerActorId() || pocketPersonaActorId(this.state) : ''
    const notificationUnread = this.state?.notifications.filter((entry) => !entry.read && !entry.dismissedAt && notificationBelongsToDevice(this.state!, owner, entry.deviceOwnerActorId)).length || 0
    this.notificationIsland.dataset.unread = String(notificationUnread > 0)
    this.notificationIsland.setAttribute('aria-label', notificationUnread ? `Open Notification Center, ${notificationUnread} unread` : 'Open Notification Center')
  }

  private recordOperationProgress(operation: PocketOperationProgress): void {
    if (this.settledOperationRequests.has(operation.requestId)) return
    const terminal = operation.phase === 'complete' || operation.phase === 'error'
    if (terminal) {
      this.settledOperationRequests.add(operation.requestId)
      if (this.settledOperationRequests.size > 100) this.settledOperationRequests.delete(this.settledOperationRequests.values().next().value!)
    }
    this.operations.set(operation.requestId, operation)
    const updated = this.updateOperationProgress(operation)
    if (this.currentApp === 'contacts' && (terminal || !updated)) this.render(false)
    if (terminal) window.setTimeout(() => {
      if (this.operations.get(operation.requestId) !== operation) return
      this.operations.delete(operation.requestId)
      if (operation.phase !== 'error') this.updateOperationProgress(null, operation.requestId)
      if (this.currentApp === 'contacts' || (this.currentApp === 'settings' && operation.task === 'persona-profile')) this.render(false)
      if (this.setupModalOpen && this.setupModalBody && !this.setupPersonaEditing) this.renderFirstChatSetupBody()
    }, operation.phase === 'error' ? 1_800 : 700)
  }

  private updateOperationProgress(operation: PocketOperationProgress | null, requestId = operation?.requestId || ''): boolean {
    if (!requestId) return false
    const selector = `[data-operation-request="${CSS.escape(requestId)}"]`
    const node = this.screen.querySelector<HTMLElement>(selector) || this.setupModalBody?.querySelector<HTMLElement>(selector) || null
    if (!node) return false
    if (!operation) { node.remove(); return true }
    const label = node.querySelector<HTMLElement>('[data-operation-message]')
    if (label) label.textContent = operation.message
    node.dataset.phase = operation.phase
    if (operation.phase === 'complete' || operation.phase === 'error') node.querySelector('.lp-indeterminate')?.remove()
    const action = this.screen.querySelector<HTMLButtonElement>(`[data-operation-action="${CSS.escape(requestId)}"]`) || this.setupModalBody?.querySelector<HTMLButtonElement>(`[data-operation-action="${CSS.escape(requestId)}"]`)
    if (action && (operation.phase === 'complete' || operation.phase === 'error')) {
      action.disabled = false
      action.textContent = action.dataset.operationIdle || (operation.phase === 'error' ? 'Retry enrichment' : 'Enrich with LLM')
      delete action.dataset.operationAction
      this.screen.querySelector(`[data-operation-stop="${CSS.escape(requestId)}"]`)?.remove()
      this.setupModalBody?.querySelector(`[data-operation-stop="${CSS.escape(requestId)}"]`)?.remove()
    }
    return true
  }

  private updateSettingsDiagnostics(): void {
    const keyStatus = this.screen.querySelector<HTMLElement>('[data-pocket-jev-key-status]')
    if (keyStatus) keyStatus.textContent = this.jevKeyConfigured ? 'API key saved on the host.' : 'No TypeSafe API key saved.'
    const generationNode = this.screen.querySelector<HTMLElement>('[data-pocket-generation-diagnostic]')
    if (generationNode) {
      const run = [...(this.generation?.history || this.preferences.generationHistory || [])].reverse().find((entry) => entry.task === 'connection-test')
      generationNode.dataset.status = run?.status || 'idle'
      generationNode.textContent = !run ? 'Not tested yet.' : run.status === 'started' ? '● Testing…'
        : run.status === 'completed' ? `✓ Success · ${run.latencyMs ?? 0} ms · ${run.connectionName} / ${run.model}`
          : `Failed · ${run.error || 'Unknown provider error'}`
      const testButton = this.screen.querySelector<HTMLButtonElement>('[data-pocket-generation-test]')
      if (testButton) testButton.disabled = !this.caps?.generation || run?.status === 'started'
    }
    const effectiveNode = this.screen.querySelector<HTMLElement>('[data-pocket-generation-effective]')
    if (effectiveNode) {
      const effective = this.generation?.effective
      const title = effectiveNode.querySelector<HTMLElement>('strong')
      const detail = effectiveNode.querySelector<HTMLElement>('span')
      if (title) title.textContent = effective?.name || 'No effective connection'
      const model = (this.settingsDraft?.generationMode === 'sidecar' && this.settingsDraft.sidecarModelOverride) || effective?.model || 'model not set'
      if (detail) detail.textContent = effective ? `${effective.provider} · ${model}` : 'Configure a Lumiverse LLM connection.'
    }
    const swarmNode = this.screen.querySelector<HTMLElement>('[data-pocket-swarm-status]')
    if (swarmNode && this.swarmProfile) {
      swarmNode.dataset.status = this.swarmProfile.status
      swarmNode.textContent = this.swarmProfile.status === 'connected'
        ? `Connected · ${this.swarmProfile.checkpoint || 'profile macros resolved'}`
        : this.swarmProfile.status === 'disabled' ? 'Swarm profile sync is disabled.'
          : this.swarmProfile.status === 'error' ? `Error · ${this.swarmProfile.error}`
            : 'Swarm Studio macros were not detected for this character/persona.'
    }
    for (const row of this.screen.querySelectorAll<HTMLElement>('[data-pocket-swarm-macro]')) {
      const name = row.dataset.pocketSwarmMacro as keyof NonNullable<SwarmVisualProfile['fields']>
      const field = this.swarmProfile?.fields?.[name]
      row.textContent = `${name} · ${field?.detected ? `${field.length} chars · ${field.preview}` : 'empty'}`
    }
  }

  private updatePreferences(next: DevicePreferences, options: { persist?: boolean; resize?: boolean } = {}): void {
    const dockSideFocused = document.activeElement?.getAttribute('aria-label') === 'Desktop phone side'
    const normalized = normalizePreferences(next)
    this.settingsRevision++
    const dockSideChanged = normalized.desktopDockSide !== this.preferences.desktopDockSide
    if (this.settingsDraft) Object.assign(this.settingsDraft, structuredClone(normalized))
    else this.settingsDraft = structuredClone(normalized)
    this.preferences = normalized
    applyPocketTouchScroll(this.mobileWidget, normalized.nativeTouchScrollMode)
    this.applyAppearance()
    if (options.resize || dockSideChanged) this.resizeExpanded()
    if (dockSideFocused) {
      const restoreSideFocus = () => {
        if (!this.screen.isConnected) return
        this.dockFocusObserver?.disconnect()
        this.dockFocusObserver = null
        if (!this.destroyed && this.expanded && (document.activeElement === document.body || document.activeElement?.getAttribute('aria-label') === 'Desktop phone side')) {
          this.screen.querySelector<HTMLSelectElement>('select[aria-label="Desktop phone side"]')?.focus({ preventScroll: true })
        }
      }
      this.dockFocusObserver?.disconnect()
      this.dockFocusObserver = new MutationObserver(restoreSideFocus)
      this.dockFocusObserver.observe(document.body, { childList: true, subtree: true })
      restoreSideFocus()
    }
    this.mountInlineArtifacts()
    this.refreshActivityConnectors()
    if (options.persist === false) return
    window.clearTimeout(this.settingsSaveTimer)
    this.settingsSaveTimer = window.setTimeout(() => {
      const id=requestId('preferences')
      this.settingsSaveRevisions.set(id,this.settingsRevision)
      if(this.settingsSaveRevisions.size>64)this.settingsSaveRevisions.delete(this.settingsSaveRevisions.keys().next().value!)
      this.send('lumiphone:save_preferences', { requestId:id, preferences: this.settingsDraft || this.preferences })
    }, 240)
  }

  private showIncomingNotification(notification: PhoneNotification): void {
    if (this.expanded && notification.app === 'messages' && this.currentApp === 'messages' && notification.route?.app === 'messages' && notification.route.conversationId === this.selectedConversationId) return
    if (this.state && !notificationBelongsToDevice(this.state, this.currentDeviceOwnerActorId(), notification.deviceOwnerActorId)) return
    if (!this.expanded) {
      this.launcher.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 360 })
      return
    }
    window.clearTimeout(this.notificationTimer)
    this.shell.querySelector('.lp-floating-notification')?.remove()
    const toast = button('', 'lp-floating-notification')
    toast.setAttribute('role', 'status')
    toast.append(icon(notification.app), el('span', 'lp-grow', ''), el('span', 'lp-home-activity-arrow', '›'))
    const copy = toast.children[1]
    copy.append(el('strong', '', notification.title), el('span', '', notification.body))
    toast.addEventListener('click', () => {
      this.send('lumiphone:notification_mark_read', { notificationId: notification.id })
      this.openPocket(notification.route || { app: notification.app })
      toast.remove()
    })
    this.shell.appendChild(toast)
    this.notificationTimer = window.setTimeout(() => toast.remove(), 6_000)
  }

  private applyAppearance(): void {
    const settings = this.settingsDraft || this.preferences
    const identity = this.syncSurfaceIdentity()
    // Persona-specific appearance belongs only to the Persona-owned phone.
    // Inspection surfaces deliberately fall back to the device-wide theme so
    // the active RP Persona cannot visually bleed onto another actor's phone.
    const persona = identity.role === 'persona' && this.activePersona
      ? settings.personaAppearance[this.activePersona.id]
      : null
    const appearance = persona?.enabled ? persona : settings
    this.shell.dataset.theme = appearance.theme
    this.shell.style.setProperty('--lp-accent', appearance.colors.accent)
    this.shell.style.setProperty('--lp-outgoing', outgoingSurface(appearance.colors.accent))
    this.shell.style.setProperty('--lp-bezel', appearance.colors.bezel)
    this.shell.style.setProperty('--lp-bg', appearance.colors.background)
    this.shell.style.setProperty('--lp-surface', appearance.colors.surface)
    this.shell.style.setProperty('--lp-text', appearance.colors.text)
    const homeWallpaper = wallpaperCss(appearance.colors.wallpaperPrimary, appearance.colors.wallpaperSecondary)
    const chatWallpaper = wallpaperCss(appearance.colors.chatPrimary, appearance.colors.chatSecondary)
    const homeSetting = personaWallpaperActive(persona, 'home') ? persona!.homeWallpaper : settings.homeWallpaper
    const chatSetting = personaWallpaperActive(persona, 'chat') ? persona!.chatWallpaper : settings.chatWallpaper
    const homeImage = homeSetting.source ? (personaWallpaperActive(persona, 'home') ? this.resolvedWallpapers.personaHome : this.resolvedWallpapers.deviceHome).url : ''
    const chatImage = chatSetting.source ? (personaWallpaperActive(persona, 'chat') ? this.resolvedWallpapers.personaChat : this.resolvedWallpapers.deviceChat).url : ''
    const imageLayer = (url: string, setting: typeof homeSetting, gradient: string) => url
      ? `linear-gradient(rgba(7,6,11,${setting.scrim}),rgba(7,6,11,${setting.scrim})),url(${JSON.stringify(url)}),${gradient}`
      : gradient
    this.shell.style.setProperty('--lp-wallpaper', imageLayer(homeImage, homeSetting, homeWallpaper))
    this.shell.style.setProperty('--lp-chat-wallpaper', imageLayer(chatImage, chatSetting, chatWallpaper))
    this.shell.style.setProperty('--lp-home-wallpaper-size', homeSetting.fit === 'stretch' ? '100% 100%' : homeSetting.fit)
    this.shell.style.setProperty('--lp-home-wallpaper-position', `${homeSetting.focalX * 100}% ${homeSetting.focalY * 100}%`)
    this.shell.style.setProperty('--lp-chat-wallpaper-size', chatSetting.fit === 'stretch' ? '100% 100%' : chatSetting.fit)
    this.shell.style.setProperty('--lp-chat-wallpaper-position', `${chatSetting.focalX * 100}% ${chatSetting.focalY * 100}%`)
    const conversation=this.currentApp==='messages'?this.state?.conversations.find(c=>c.id===this.selectedConversationId):undefined
    const chat=conversation?.appearance
    this.shell.style.setProperty('--lp-bubble-radius',`${chat?.radius ?? settings.bubbleRadius}px`)
    this.shell.style.setProperty('--lp-bubble-padding',`${chat?.padding ?? settings.bubblePadding}px`)
    if(chat?.wallpaper?.source && this.conversationWallpapers[conversation!.id])this.shell.style.setProperty('--lp-chat-wallpaper',imageLayer(this.conversationWallpapers[conversation!.id],chat.wallpaper,chatWallpaper))
    const iconPack=persona?.enabled ? persona.iconPack ?? settings.iconPack : settings.iconPack
    const pack=ICON_PACKS[iconPack]
    this.shell.dataset.iconPack=iconPack
    this.shell.style.setProperty('--lp-icon-bg',iconPack==='custom'?(persona?.enabled && persona.iconPack ? persona.iconBackground ?? settings.iconBackground : settings.iconBackground):pack.background)
    this.shell.style.setProperty('--lp-icon-fg',iconPack==='custom'?(persona?.enabled && persona.iconPack ? persona.iconForeground ?? settings.iconForeground : settings.iconForeground):pack.glyph)
    this.shell.style.setProperty('--pocket-ui-scale', String(settings.independentUiScale ? calculatePhoneSurface(settings.handsetScale).fullscreen ? settings.mobileUiScale : settings.desktopUiScale : settings.uiScale))
    this.shell.style.setProperty('--lp-animation-ms', `${settings.reducedMotion ? 0 : settings.animationDurationMs}ms`)
    this.shell.dataset.reducedMotion = String(settings.reducedMotion)
    const customCss = [settings.customCss, persona?.enabled ? persona.customCss : ''].filter(Boolean).join('\n')
    const surfaceSelector = `[data-pocket-surface=\"${identity.surfaceId}\"]`
    this.customStyle.textContent = customCss ? `@scope (${surfaceSelector}) { ${customCss} }` : ''
  }

  private open(): void {
    if (!this.pocketEnabled) {
      this.portalView = 'home'
      this.drawer.activate()
      return
    }
    if (!this.widget) {
      this.drawer.activate()
      this.mountPhoneInDrawer()
      return
    }
    this.expanded = true
    window.clearTimeout(this.collapseTimer)
    this.launcherFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (!this.mountInteractiveSurface()) {
      this.expanded = false
      this.drawer.activate()
      this.mountPhoneInDrawer()
      return
    }
    this.launcher.hidden = true
    this.shell.hidden = false
    this.resizeExpanded()
    this.render(true)
    this.refresh()
    this.announceView()
    requestAnimationFrame(() => {
      this.shell.tabIndex = -1
      this.shell.focus({ preventScroll: true })
    })
  }

  private close(): void {
    this.authoringSheetDismiss?.()
    this.conversationDeleteDismiss?.(); this.conversationDeleteDismiss = null
    this.lorebookPicker?.dismiss(); this.lorebookPicker = null
    this.voicePlayer.stop()
    this.inlineVoicePlayer.stop()
    for (const ui of this.launcherSessions.values()) {
      ui.placingSlot = undefined; ui.drawer = false; ui.query = ''
      if (!ui.pending) { ui.draft = undefined; ui.selected = undefined; ui.selectedItem = undefined; ui.placingSlot = undefined; ui.folderId = undefined; ui.widgetPicker = false; ui.error = undefined }
    }
    if (!this.expanded && !this.widget && !this.dockPanel && !this.mobileWidget) return
    this.expanded = false
    this.shell.hidden = true
    for (const cleanup of this.viewCleanups.splice(0)) cleanup()
    this.launcher.hidden = false
    this.releaseDockPanel()
    if (this.mobileWidget) {
      this.mobileWidget.setFullscreen(false)
      this.mobileWidget.setVisible(false)
    }
    this.announceView()
    window.clearTimeout(this.collapseTimer)
    this.collapseTimer = window.setTimeout(() => {
      if (this.pocketEnabled) this.launcherFocus?.focus({ preventScroll: true })
      this.launcherFocus = null
    }, this.preferences.reducedMotion || this.preferences.animation === 'none' ? 0 : this.preferences.animationDurationMs)
  }

  private resizeExpanded(): void {
    if (!this.expanded) return
    const previousRoot = this.handsetHost.parentElement
    this.mountInteractiveSurface()
    this.applyAppearance()
    // Shared host controls belong to their placement root; remount after a device moves.
    if (this.currentApp === 'settings' && previousRoot !== this.handsetHost.parentElement) this.render(false)
  }

  private openApp(app: PhoneApp): void {
    this.openPocket({ app } as PocketRoute)
  }

  private renderVoiceFor(player: VoiceMessagePlayer, message: { text: string; senderName: string; senderActorId?: string }, variant: 'dm' | 'inline', defaultTranscriptOpen = false): HTMLElement {
    return player.render(message, this.preferences.ttsVoiceURI, this.preferences.voiceMessages !== false, this.preferences.ttsConnectionId, this.preferences.ttsConnectionOptions?.[this.preferences.ttsConnectionId || ''], { variant, defaultTranscriptOpen })
  }

  private inlineOptions(activity: PocketActivity): ActivityRenderOptions {
    if (!this.state) return {}
    const owner = activityDeviceOwner(this.state, activity, this.currentDeviceOwnerActorId())
    const persona = owner === pocketPersonaActorId(this.state) && this.activePersona ? this.preferences.personaAppearance[this.activePersona.id] : null
    const appearance = persona?.enabled ? persona : this.preferences
    const image = personaWallpaperActive(persona, 'chat') ? this.resolvedWallpapers.personaChat : this.resolvedWallpapers.deviceChat
    const wallpaper = personaWallpaperActive(persona, 'chat') ? persona!.chatWallpaper : this.preferences.chatWallpaper
    const gradient = wallpaperCss(appearance.colors.chatPrimary, appearance.colors.chatSecondary)
    const background = wallpaper.source && image.url ? `linear-gradient(rgba(7,6,11,${wallpaper.scrim}),rgba(7,6,11,${wallpaper.scrim})),url(${JSON.stringify(image.url)}),${gradient}` : gradient
    return { appearance: this.preferences.inlineAppearance || 'cards', reducedMotion: this.preferences.reducedMotion || this.preferences.animation === 'none', clock: activityClock(activity, this.state), accent: appearance.colors.accent, background,
      backgroundSize: `cover,${wallpaper.fit},cover`, backgroundPosition: `center,${wallpaper.focalX * 100}% ${wallpaper.focalY * 100}%,center`,
      textColor: appearance.colors.text, surfaceColor: appearance.colors.surface, theme: appearance.theme, renderInlineVoice: message => this.renderVoiceFor(this.inlineVoicePlayer, message, 'inline', true),
      avatarUrl: activity.presentation?.senderActorId ? resolvePocketActor(this.state, activity.presentation.senderActorId)?.avatarUrl : undefined,
      avatars: Object.fromEntries((activity.presentation?.batchMessages || []).map(row => [row.senderActorId || '', resolvePocketActor(this.state!, row.senderActorId || '')?.avatarUrl || ''])) }
  }

  private openActivity(activity: PocketActivity): void {
    if (!this.state) return
    const owner = activityDeviceOwner(this.state, activity, this.currentDeviceOwnerActorId())
    if (!owner) { this.showError('This conversation is no longer available.'); return }
    if (owner !== this.currentDeviceOwnerActorId()) {
      if (this.cameraBusy) this.send('lumiphone:camera_cancel', { requestId: this.cameraRequestId })
      this.cameraRequestId = ''; this.cameraBusy = false; this.cameraReady = false; this.cameraPreview = ''; this.cameraContactId = ''; this.cameraNpcDraft = null
      this.deviceOwnerActorId = owner
      this.selectedConversationId = ''; this.selectedMessageId = ''
      this.router.reset({ app: 'home' })
      this.syncSurfaceIdentity(); this.updateBadge(); this.renderDrawerLanding()
    }
    this.openPocket(activity.route)
  }

  private leaveLauncher(): boolean {
    const ui = this.launcherSessions.get(this.deviceIdentity().key)
    if (!ui || (!ui.drawer && !ui.draft && !ui.folderId && !ui.widgetPicker)) return false
    if (ui.pending) return true
    if (ui.folderId || ui.widgetPicker) { ui.folderId = undefined; ui.widgetPicker = false; this.render(false); this.screen.querySelector<HTMLElement>('[aria-label="Open app drawer"]')?.focus({ preventScroll: true }); return true }
    const focus = ui.draft ? 'Edit home screen' : 'Open app drawer'
    ui.placingSlot = undefined; ui.drawer = false; ui.query = ''; ui.draft = undefined; ui.selected = undefined; ui.selectedItem = undefined; ui.error = undefined
    this.render(false)
    this.screen.querySelector<HTMLElement>(`[aria-label="${focus}"]`)?.focus({ preventScroll: true })
    return true
  }

  private back(): void {
    if(this.currentApp==='dating' && !this.selectedConversationId && backDating(this.datingUI)){this.render(false);return}
    this.openPocket(this.router.back(), false)
  }

  private home(): void {
    const ui = this.launcherSessions.get(this.deviceIdentity().key)
    if (ui) { ui.drawer = false; ui.query = ''; ui.placingSlot = undefined; ui.folderId = undefined; ui.widgetPicker = false }
    this.openPocket(this.router.home(), false)
  }

  private openPocket(routeInput: PocketRoute, pushHistory = true): void {
    if (!this.pocketEnabled) return
    let normalized = normalizePocketRoute(routeInput)
    if(normalized.app==='messages' && this.state?.conversations.find(c=>c.id===('conversationId' in normalized?normalized.conversationId:undefined))?.channel==='dating')normalized={app:'dating',conversationId:normalized.conversationId}
    if (this.state && LAUNCHER_APPS.some(entry => entry.app === normalized.app) && !pocketAppInstalled(normalizeLauncherLayout(this.state.launcherLayouts?.[this.currentDeviceOwnerActorId()]), normalized.app)) {
      const key = this.deviceIdentity().key, ui = this.storeSessions.get(key) || {}
      ui.focusApp = normalized.app as typeof LAUNCHER_APPS[number]['app']; ui.query = ''; ui.filter = 'all'; this.storeSessions.set(key, ui)
      normalized = { app: 'appstore' }
    }
    const route = this.router.navigate(normalized, !pushHistory)
    if (!this.state) {
      this.pendingRoute = route
      this.open()
      this.refresh()
      return
    }
    if (!this.expanded) this.open()
    if (this.currentApp === 'settings' && route.app !== 'settings') this.settingsDraft = null
    if (this.currentApp === 'calendar' && route.app !== 'calendar') { this.pendingEventSuggestion = null; this.manualEventConversationId = '' }
    if(this.currentApp==='gallery' && route.app!=='gallery'){this.chatPhotoSelection=null;this.personaPhotoDraft=null;this.pendingNativeSticker=null}
    this.currentApp = route.app
    if(route.app==='dating'){if(route.conversationId)this.send('lumiphone:mark_read',{app:'messages',conversationId:route.conversationId});this.selectedConversationId=route.conversationId||'';this.selectedConversationView='thread';this.selectedMessageId=''}
    if (route.app === 'messages') {
      const owner = this.currentDeviceOwnerActorId() || pocketPersonaActorId(this.state)
      const conversation = (route.conversationId ? this.state.conversations.find((entry) => entry.id === route.conversationId && conversationVisibleOnDevice(this.state!, entry, owner)) : null)
        || (route.contactId ? this.state.conversations.find((entry) => entry.kind === 'direct' && conversationVisibleOnDevice(this.state!, entry, owner) && conversationActorIds(entry).includes(route.contactId!)) : null)
      this.selectedConversationId = conversation?.id || ''
      this.selectedConversationView = route.view || 'thread'
      this.selectedMessageId = conversation && route.messageId && conversation.messages.some((entry) => entry.id === route.messageId) ? route.messageId : ''
      this.pendingMessageScrollId = this.selectedMessageId
      this.send('lumiphone:mark_read', conversation ? { app: 'messages', conversationId: conversation.id } : { app: 'messages' })
    } else if (route.app === 'contacts') {
      const contact = route.contactId ? this.state.contacts.find((entry) => entry.id === route.contactId) : null
      this.selectedContactId = route.view === 'bank-entry' ? route.contactId || '' : contact?.id || ''
      this.selectedContactGroupId = route.groupId || ''
      this.selectedContactView = contact ? route.view === 'config' ? 'config' : 'detail' : route.view || 'list'
      this.send('lumiphone:mark_read', { app: 'contacts' })
    } else if (route.app === 'trackers') {
      const tracker = route.trackerId ? this.state.trackers.find((entry) => entry.id === route.trackerId) : null
      this.selectedTrackerId = tracker?.id || (route.trackerId && (route.trackerId.startsWith('__template') || route.trackerId === '__settings' || route.trackerId === '__custom') ? route.trackerId : '')
      this.selectedTrackerView = route.view || 'detail'
      this.send('lumiphone:mark_read', { app: 'trackers' })
    } else if (route.app === 'calendar') {
      this.selectedEventId = route.eventId === '__new__' || (route.eventId && this.state.events.some((entry) => entry.id === route.eventId)) ? route.eventId : ''
      this.send('lumiphone:mark_read', { app: 'calendar' })
    } else if (route.app === 'notes') {
      this.selectedNoteId = route.noteId === '__new__' || (route.noteId && this.state.notes.some((entry) => entry.id === route.noteId)) ? route.noteId : ''
      this.send('lumiphone:mark_read', { app: 'notes' })
    } else if (route.app === 'camera') {
      const contactId = route.draft ? '__draft__' : route.contactId || ''
      if (contactId !== this.cameraContactId) {
        this.cameraContactId = contactId
        this.cameraPreview = ''; this.cameraReady = false; this.cameraRequestId = ''; this.cameraBusy = false; this.cameraProgress = ''
        const contact = this.state.contacts.find(entry => entry.id === contactId)
        this.cameraNpcDraft = route.draft ? this.npcDraft : null
        this.cameraVariants = []
        const subject = contact || this.cameraNpcDraft
        this.cameraDraft = { scene: subject ? [`Portrait of ${subject.name}`, subject.phoneProfile?.appearance || subject.identityBrief, 'Head and shoulders, one subject, looking at the camera, clean background'].filter(Boolean).map(part => part.trim().replace(/[.!]+$/, '')).join('. ') + '.' : '', enhance: false }
        this.cameraOptions = { purpose: route.draft ? 'draft' : contactId ? 'contact' : 'scene', aspect: contactId ? '1:1' : '', connectionId: '', model: '' }
        this.cameraFocus = { x: 50, y: 50 }; this.cameraImageId = ''
      }
      this.send('lumiphone:image_options')
      this.send('lumiphone:mark_read', { app: 'camera' })
    } else if (route.app === 'gallery') {
      this.selectedGalleryImageId = route.imageId || ''
      this.requestGallery(this.galleryScope)
      this.send('lumiphone:mark_read', { app: 'gallery' })
    } else if (route.app === 'settings') {
      this.selectedSettingsSection = route.section || ''
      this.settingsDraft ||= structuredClone(this.preferences)
      if (this.selectedSettingsSection === 'camera') this.send('lumiphone:image_options', {})
      if (this.selectedSettingsSection === 'prompt-review') this.loadPromptReview()
      if (this.selectedSettingsSection === 'image-diagnostics') { this.imageDiagnostics = null; this.imageDiagnosticsRequest = this.send('lumiphone:get_image_diagnostics') }
      this.send('lumiphone:mark_read', { app: 'settings' })
    } else if (route.app !== 'home') {
      this.send('lumiphone:mark_read', { app: route.app })
    }
    this.announceView()
    this.render(true)
  }

  private installInlineArtifactObserver(): void {
    if (this.inlineArtifactObserver || typeof MutationObserver === 'undefined') return
    this.inlineArtifactObserver = new MutationObserver(records => {
      if (this.pocketEnabled && !this.freeformSession && records.some(affectsInlineActivity)) this.scheduleInlineArtifactMount()
    })
    this.inlineArtifactObserver.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-pocket-inline-anchor'] })
    this.scheduleInlineArtifactMount()
  }

  private scheduleInlineArtifactMount(): void {
    if (this.inlineMountFrame || this.destroyed) return
    let firedSynchronously = false
    const frame = requestAnimationFrame(() => {
      firedSynchronously = true
      this.inlineMountFrame = 0
      this.mountInlineArtifacts()
    })
    // Browser RAF is asynchronous, but test hosts/polyfills may invoke the
    // callback synchronously. Do not overwrite the callback's reset with the
    // returned handle in that case or future inline mounts will deadlock.
    if (!firedSynchronously) this.inlineMountFrame = frame
  }

  private inlineHosts(activityId: string): HTMLElement[] {
    return [...document.querySelectorAll<HTMLElement>('[data-pocket-inline-anchor]')]
      .filter((node) => node.dataset.pocketInlineAnchor === activityId)
  }

  private provisionalActivityIsActive(record: { activity: PocketActivity; origin: PocketTurnCandidateOrigin }): boolean {
    const active = this.activeContext()
    if (record.activity.scope.chatId !== active.chatId || record.activity.scope.characterId !== active.characterId) return false
    if (record.origin.chatId !== active.chatId) return false
    const selection = [...(this.state?.hostSwipeSelections || [])].reverse().find((entry) => entry.hostMessageId === record.origin.hostMessageId)
    return !selection || selection.swipeId === record.origin.swipeId
  }

  private inlineActivity(activityId: string): PocketActivity | undefined {
    const canonical = this.knownActivities.get(activityId)
    if (canonical) return canonical
    const provisional = this.provisionalActivities.get(activityId)
    return provisional && this.provisionalActivityIsActive(provisional) ? provisional.activity : undefined
  }

  private mountInlineArtifacts(): void {
    if (!this.pocketEnabled || this.freeformSession) return
    const active = this.activeContext()
    const entries: PhoneSequenceEntry[] = []
    for (const host of document.querySelectorAll<HTMLElement>('[data-pocket-inline-anchor]')) {
      const activityId = host.dataset.pocketInlineAnchor || ''
      const activity = this.inlineActivity(activityId)
      if (!activity || activity.scope.chatId !== active.chatId || activity.scope.characterId !== active.characterId) {
        if (host.dataset.pocketMounted === 'true') host.replaceChildren()
        host.hidden = true
        delete host.dataset.pocketMounted
        delete host.dataset.pocketSequence
        continue
      }
      host.hidden = false
      host.classList.add('pocket-inline-anchor')
      host.dataset.pocketActivityId = activity.id
      const options = this.inlineOptions(activity)
      host.dataset.pocketMounted = 'true'
      entries.push({ host, activity, options, owner: this.state ? activityDeviceOwner(this.state, activity, this.currentDeviceOwnerActorId()) || '' : '' })
      const fallback = this.injectedActivities.get(activity.id)
      if (fallback) {
        this.ctx.dom.uninject(fallback)
        this.injectedActivities.delete(activity.id)
      }
      this.pendingActivities.delete(activity.id)
    }
    refreshPhoneSequences(entries, (activity, route) => this.openActivity({ ...activity, route }))
    this.refreshActivityConnectors()
  }

  private refreshActivityConnectors(): void {
    if (!this.state) return
    const entries = [...this.injectedActivities].flatMap(([id, host]) => {
      const activity = this.inlineActivity(id)
      return activity && (activity.kind === 'message' || activity.kind === 'call') ? [{ host, activity, options: this.inlineOptions(activity), owner: activityDeviceOwner(this.state!, activity, this.currentDeviceOwnerActorId()) || '' }] : []
    })
    refreshActivityConnectors(entries, activity => this.openActivity(activity))
  }

  private pruneInactiveActivitySurfaces(): void {
    for (const [activityId, injected] of this.injectedActivities) {
      if (this.inlineActivity(activityId)) continue
      this.ctx.dom.uninject(injected)
      this.injectedActivities.delete(activityId)
      this.pendingActivities.delete(activityId)
    }
    this.refreshActivityConnectors()
    for (const activityId of [...this.pendingActivities.keys()]) {
      if (!this.inlineActivity(activityId)) this.pendingActivities.delete(activityId)
    }
  }

  private clearActivitySurfaces(clearKnown = false, clearProvisional = false): void {
    for (const injected of this.injectedActivities.values()) this.ctx.dom.uninject(injected)
    this.injectedActivities.clear()
    this.pendingActivities.clear()
    window.clearInterval(this.receiptSweepTimer)
    this.receiptSweepTimer = 0
    if (clearKnown) { this.knownActivities.clear(); this.inlineVoicePlayer.stop() }
    if (clearProvisional) this.provisionalActivities.clear()
    for (const host of document.querySelectorAll<HTMLElement>('[data-pocket-inline-anchor]')) {
      host.replaceChildren()
      host.hidden = true
      delete host.dataset.pocketMounted
      delete host.dataset.pocketActivityId
      delete host.dataset.pocketSequence
    }
  }

  private queueActivityReceipt(activity: PocketActivity, sweep = true): void {
    if (!this.pocketEnabled || this.freeformSession) return
    const active = this.activeContext()
    if (activity.scope.chatId !== active.chatId || activity.scope.characterId !== active.characterId) return
    if (activity.source?.messageId && !this.injectedActivities.has(activity.id) && !this.pendingActivities.has(activity.id)) {
      this.pendingActivities.set(activity.id, Date.now() + 30_000)
    }
    if (sweep) this.sweepActivityReceipts()
  }

  private sweepActivityReceipts(scanAnchors = true): void {
    if (this.destroyed || !this.pocketEnabled || this.freeformSession) return
    if (scanAnchors) this.mountInlineArtifacts()
    const now = Date.now()
    let injectedAny = false
    for (const [activityId, expiresAt] of this.pendingActivities) {
      const activity = this.inlineActivity(activityId)
      if (!activity || expiresAt <= now) {
        this.pendingActivities.delete(activityId)
        continue
      }
      const injected = activityReceipt(this.ctx, activity, () => this.openActivity(activity), this.inlineOptions(activity))
      if (!injected) continue
      this.pendingActivities.delete(activityId)
      this.injectedActivities.set(activityId, injected)
      injectedAny = true
    }
    if (injectedAny) this.refreshActivityConnectors()
    if (!this.pendingActivities.size) {
      window.clearInterval(this.receiptSweepTimer)
      this.receiptSweepTimer = 0
    } else if (!this.receiptSweepTimer) {
      this.receiptSweepTimer = window.setInterval(() => this.sweepActivityReceipts(false), 1_500)
    }
  }

  private render(transition = false): void {
    if (!transition && this.state && this.currentApp === 'appstore') {
      const mounted = this.screen.querySelector<HTMLDivElement>('.lumiphone-app-view[data-store-device]')
      if (mounted?.dataset.storeDevice === this.deviceIdentity().key && updateAppStoreView(mounted, normalizeLauncherLayout(this.state.launcherLayouts?.[this.currentDeviceOwnerActorId()]))) {
        this.applyAppearance(); return
      }
    }
    const oldView = this.screen.querySelector<HTMLElement>('.lumiphone-app-view')
    const oldViewScroll = oldView?.scrollTop || 0
    const oldThread = this.screen.querySelector<HTMLElement>('[data-pocket-thread]')
    const pendingMessageScroll = this.currentApp === 'messages' ? this.pendingMessageScrollId : ''
    const focusedReplyControl = this.screen.contains(document.activeElement) && Boolean(document.activeElement?.matches('.lp-compose > button'))
    const oldThreadScroll = oldThread?.scrollTop
    const oldMessageComposerHeight = oldThread?.parentElement?.querySelector<HTMLTextAreaElement>('[data-pocket-composer]')?.style.height
    const oldThreadNearBottom = oldThread ? oldThread.scrollHeight - oldThread.clientHeight - oldThread.scrollTop < 72 : false
    const focusedAppearance=this.screen.contains(document.activeElement)?(document.activeElement as HTMLElement)?.dataset.appearanceFocus:undefined
    const focusedDockSide = document.activeElement?.getAttribute('aria-label') === 'Desktop phone side'
    const focusedTrackerContext = this.screen.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.dataset.trackerContextControl : undefined
    const focusedContact = this.currentApp === 'contacts' && this.screen.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.dataset.contactFocus : ''
    const focusedSocial = this.screen.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.dataset.socialFocus : ''
    const socialSelection = document.activeElement instanceof HTMLTextAreaElement ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] as const : undefined
    const focusedLauncher = this.screen.contains(document.activeElement) ? (document.activeElement as HTMLElement)?.dataset.launcherFocus : ''
    const focusedLauncherSelection = document.activeElement instanceof HTMLInputElement && focusedLauncher ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] as const : null
    const focusedComposer = document.activeElement instanceof HTMLTextAreaElement ? document.activeElement.dataset.pocketComposer : ''
    const selection = document.activeElement instanceof HTMLTextAreaElement ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] as const : null
    const lorebookScope = `${this.state?.chatId}:${this.state?.characterId}:${JSON.stringify(this.router.current)}`
    if (this.lorebookPicker && this.lorebookPicker.scope !== lorebookScope) { this.lorebookPicker.dismiss(); this.lorebookPicker = null }
    for (const cleanup of this.viewCleanups.splice(0)) cleanup()
    if (!this.state) {
      this.screen.replaceChildren(this.loadingView())
      return
    }
    this.applyAppearance()
    const view = this.currentApp === 'home' ? this.renderHome()
      : this.currentApp === 'messages' ? this.renderMessages()
      : this.currentApp === 'contacts' ? this.renderContacts()
      : this.currentApp === 'gallery' ? this.renderGallery()
      : this.currentApp === 'camera' ? this.renderCamera()
      : this.currentApp === 'notes' ? this.renderNotes()
      : this.currentApp === 'weather' ? this.renderWeather()
      : this.currentApp === 'calendar' ? this.renderCalendar()
      : this.currentApp === 'trackers' ? this.renderTrackers()
      : this.currentApp === 'notifications' ? this.renderNotifications()
      : this.currentApp === 'dating' ? this.renderDating()
      : this.currentApp === 'spotify' ? this.renderSpotify()
      : this.currentApp === 'sharing' ? this.renderSharing()
      : NATIVE_APP_IDS.includes(this.currentApp as NativeApp) ? this.renderNative()
      : this.currentApp === 'appstore' ? this.renderStore()
      : isSocialApp(this.currentApp) ? this.renderSocial(this.currentApp)
      : this.renderSettings()
    view.classList.add('lumiphone-app-view')
    if (this.currentApp === 'contacts' && ['config', 'new', 'draft'].includes(this.selectedContactView)) {
      const key = `${this.state.chatId}:${this.state.characterId}:${this.selectedContactId}:${this.selectedContactView}`
      const fields = [...view.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>('input, textarea, select')]
      const draft = this.contactFormDrafts.get(key)
      fields.forEach((field, index) => { if (draft?.[index]) { field.value = draft[index].value; if (field instanceof HTMLInputElement) field.checked = draft[index].checked } })
      const remember = () => this.contactFormDrafts.set(key, fields.map(field => ({ value: field.value, checked: field instanceof HTMLInputElement && field.checked })))
      view.addEventListener('input', remember); view.addEventListener('change', remember)
    }
    view.dataset.pocketApp = this.currentApp
    const animation = this.preferences.reducedMotion ? 'none' : this.preferences.animation
    if (transition && animation !== 'none') {
      view.dataset.animate = animation
      view.addEventListener('animationend', () => view.removeAttribute('data-animate'), { once: true })
    }
    this.screen.replaceChildren(view)
    if(!transition && focusedAppearance)view.querySelector<HTMLElement>(`[data-appearance-focus="${focusedAppearance}"]`)?.focus({preventScroll:true})
    const replacementThread = view.querySelector<HTMLElement>('[data-pocket-thread]')
    if (view.matches('.lp-thread')) view.scrollTop = 0
    // Restore the logical anchor before another synchronous state/completion update can read it.
    if (replacementThread && oldThreadScroll !== undefined && replacementThread.dataset.pocketThread === oldThread?.dataset.pocketThread && !pendingMessageScroll) {
      if (oldMessageComposerHeight) {
        const composer = view.querySelector<HTMLTextAreaElement>('[data-pocket-composer]')
        if (composer) composer.style.height = oldMessageComposerHeight
      }
      replacementThread.scrollTop = oldThreadNearBottom ? replacementThread.scrollHeight : oldThreadScroll
    }
    // A reply can deliver state and completion back-to-back before the next frame.
    // Keep focus in its replacement controls now so the next render can preserve it too.
    if (!transition && this.currentApp === 'discord' && focusedSocial === 'Channels' && !view.contains(document.activeElement)) {
      const target = [...view.querySelectorAll<HTMLElement>('[data-social-focus]')].find(node => node.dataset.socialFocus === focusedSocial && !node.closest('[hidden],details:not([open])'))
      target?.focus({ preventScroll: true })
      if (target instanceof HTMLTextAreaElement && socialSelection) target.setSelectionRange(...socialSelection)
    }
    if (!transition && focusedReplyControl && !view.contains(document.activeElement)) view.querySelector<HTMLButtonElement>('.lp-compose > button')?.focus({ preventScroll: true })
    if (!transition && focusedTrackerContext && !view.contains(document.activeElement)) {
      const control = view.querySelector<HTMLElement>(`[data-tracker-context-control="${focusedTrackerContext}"]`)
      control?.focus({ preventScroll: true })
      if (control instanceof HTMLTextAreaElement && selection) control.setSelectionRange(...selection)
    }
    if (!transition && focusedComposer && !view.contains(document.activeElement)) {
      const composer = view.querySelector<HTMLTextAreaElement>(`[data-pocket-composer="${CSS.escape(focusedComposer)}"]`)
      composer?.focus({ preventScroll: true })
      if (composer && selection) composer.setSelectionRange(selection[0], selection[1])
    }
    if (pendingMessageScroll) requestAnimationFrame(() => {
      if (view.isConnected && this.screen.contains(view) && this.pendingMessageScrollId === pendingMessageScroll) this.pendingMessageScrollId = ''
    })
    if (!transition) requestAnimationFrame(() => {
      if (this.destroyed || !view.isConnected || !this.screen.contains(view)) return
      if (!view.dataset.storeDevice && !view.matches('.lp-thread')) view.scrollTop = oldViewScroll
      if (focusedContact && !view.contains(document.activeElement)) [...view.querySelectorAll<HTMLElement>('[data-contact-focus]')].find(node => node.dataset.contactFocus === focusedContact)?.focus({ preventScroll: true })
      if (focusedSocial && !view.contains(document.activeElement)) view.querySelectorAll<HTMLElement>('[data-social-focus]').forEach(node => { if (node.dataset.socialFocus === focusedSocial && !node.closest('[hidden],details:not([open])')) { node.focus({ preventScroll: true }); if (node instanceof HTMLTextAreaElement && socialSelection) node.setSelectionRange(...socialSelection) } })
      if (focusedLauncher) view.querySelectorAll<HTMLElement>('[data-launcher-focus]').forEach(node => {
        if (node.dataset.launcherFocus !== focusedLauncher) return
        node.focus({ preventScroll: true })
        if (node instanceof HTMLInputElement && node.type !== 'search' && focusedLauncherSelection) node.setSelectionRange(...focusedLauncherSelection)
      })
      const thread = this.screen.querySelector<HTMLElement>('[data-pocket-thread]')
      if (thread && oldThreadScroll !== undefined && thread.dataset.pocketThread === oldThread?.dataset.pocketThread && !pendingMessageScroll) thread.scrollTop = oldThreadNearBottom ? thread.scrollHeight : oldThreadScroll
      if (focusedReplyControl && !view.contains(document.activeElement)) view.querySelector<HTMLButtonElement>('.lp-compose > button')?.focus({ preventScroll: true })
      if (focusedDockSide) this.screen.querySelector<HTMLSelectElement>('select[aria-label="Desktop phone side"]')?.focus({ preventScroll: true })
      if (focusedComposer && !view.contains(document.activeElement)) {
        const composer = this.screen.querySelector<HTMLTextAreaElement>(`[data-pocket-composer="${CSS.escape(focusedComposer)}"]`)
        composer?.focus({ preventScroll: true })
        if (composer && selection) composer.setSelectionRange(selection[0], selection[1])
      }
    })
  }

  private loadingView(): HTMLElement {
    const node = el('div', 'lp-page lp-empty')
    const inner = el('div')
    inner.innerHTML = `${PHONE_ICON}<p>Waking Pocket…</p>`
    node.appendChild(inner)
    return node
  }

  private page(title: string, subtitle = '', action?: PageAction): { page: HTMLDivElement; content: HTMLDivElement } {
    const page = el('div', 'lp-page')
    const nav = el('header', 'lp-nav')
    const back = button('‹ Back', 'lp-nav-action')
    back.addEventListener('click', () => this.back())
    const heading = el('div', 'lp-nav-title', title)
    if (subtitle) heading.appendChild(el('span', 'lp-nav-subtitle', subtitle))
    const right = button(action?.label || '', 'lp-nav-action')
    right.disabled = !action || action.enabled === false
    if (action?.ariaLabel) right.setAttribute('aria-label', action.ariaLabel)
    if (action) right.addEventListener('click', action.callback)
    nav.append(back, heading, right)
    const content = el('div', 'lp-content')
    page.append(nav, content)
    return { page, content }
  }

  private focusStoreApp(app?: string): void {
    const preferred = this.storeSessions.get(this.deviceIdentity().key)?.actionFocus || `app:${app}`
    const focus = [...this.screen.querySelectorAll<HTMLElement>('[data-store-focus]')].find(node => node.dataset.storeFocus === preferred && !node.closest('[hidden]'))
    const target = focus || this.screen.querySelector<HTMLElement>('.lp-store-filter[aria-pressed="true"]') || this.screen.querySelector<HTMLElement>('[data-store-focus="search"]')
    target?.focus({ preventScroll: true })
  }

  private refreshSocialImageView(key: string): void {
    if (!this.destroyed && isSocialApp(this.currentApp) && key === `${this.deviceIdentity().key}:${this.currentApp}` && this.expanded) this.render(false)
  }

  private beginSocialImage(key: string, app: SocialApp, progress: string, targetServer?: string): string {
    const ui = this.socialSessions.get(key)!, id = requestId('social_photo')
    this.socialImages.set(id, { key, app, context: this.activeContext(), owner: this.currentDeviceOwnerActorId(), targetServer, previousId: ui.imageId, previousPreview: ui.imagePreview })
    ui.imageRequestId = id; ui.imageBusy = true; ui.imageProgress = progress; ui.error = undefined
    this.refreshSocialImageView(key)
    return id
  }

  private cancelSocialImage(id: string): void {
    const job = this.socialImages.get(id)
    if (!job) return
    this.socialImages.delete(id)
    const ui = this.socialSessions.get(job.key)
    if (ui?.imageRequestId === id) { ui.imageRequestId = undefined; ui.imageBusy = false; ui.imageProgress = 'Photo operation stopped.'; ui.imageId = job.previousId; ui.imagePreview = job.previousPreview }
    this.send('lumiphone:social_photo_cancel', { ...job.context, deviceOwnerActorId: job.owner, requestId: id, app: job.app })
    this.refreshSocialImageView(job.key)
  }

  private handleSocialImage(payload: BackendPayload): boolean {
    const job = this.socialImages.get(payload.requestId)
    if (!job || !['lumiphone:camera_progress', 'lumiphone:camera_done', 'lumiphone:camera_cancelled', 'lumiphone:social_photo_uploaded', 'lumiphone:error'].includes(payload.type)) return false
    const ui = this.socialSessions.get(job.key)
    if (!ui || ui.imageRequestId !== payload.requestId) { this.socialImages.delete(payload.requestId); return true }
    if (payload.type === 'lumiphone:camera_progress') {
      ui.imageProgress = payload.message || (payload.phase === 'preview' ? 'Your photo is developing…' : 'Making your photo…')
      if (payload.imageDataUrl) ui.imagePreview = payload.imageDataUrl
    } else {
      this.socialImages.delete(payload.requestId); ui.imageRequestId = undefined; ui.imageBusy = false
      if (payload.type === 'lumiphone:error' || payload.type === 'lumiphone:camera_cancelled' || !payload.imageId) {
        ui.imageId = job.previousId; ui.imagePreview = job.previousPreview
        ui.imageProgress = payload.type === 'lumiphone:camera_cancelled' ? 'Photo operation stopped.' : undefined
        if (payload.type !== 'lumiphone:camera_cancelled') ui.error = payload.error || 'No photo came back. Your draft is still here; try again.'
      } else if (job.targetServer !== undefined) {
        ui.imageProgress = undefined
        if (job.targetServer) {
          const id = this.send('lumiphone:social_mutate', { ...job.context, deviceOwnerActorId: job.owner, app: 'discord', action: 'server', serverId: job.targetServer, imageId: payload.imageId })
          ui.pending = id; this.socialRequests.set(id, job.key)
        } else ui.serverImage = { id: payload.imageId, url: payload.imageUrl || '' }
      } else {
        ui.imageId = payload.imageId; ui.imagePreview = payload.imageUrl || ''; ui.imageProgress = 'Photo attached. Ready when you are.'; ui.mediaOpen = true; ui.composing = true
      }
    }
    this.refreshSocialImageView(job.key)
    return true
  }

  private async uploadSocialImage(key: string, app: SocialApp, targetServer?: string): Promise<void> {
    const ui = this.socialSessions.get(key)
    if (!ui || ui.imageBusy || ui.pending) return
    const deviceKey = this.deviceIdentity().key, id = this.beginSocialImage(key, app, 'Choose a photo…', targetServer), job = this.socialImages.get(id)!
    try {
      const files = await this.ctx.uploads.pickFile({ accept: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'], multiple: false, maxSizeBytes: 8 * 1024 * 1024 })
      const file = files[0]
      if (!this.socialImages.has(id) || this.destroyed) return
      if (!file || this.deviceIdentity().key !== deviceKey) { this.cancelSocialImage(id); return }
      if (!/^image\/(png|jpeg|webp|gif)$/i.test(file.mimeType) || file.bytes.length > 8 * 1024 * 1024) throw new Error('Choose a PNG, JPEG, WebP, or GIF photo up to 8 MB.')
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result || '')); reader.onerror = () => reject(reader.error || new Error('Could not read this photo.'))
        reader.readAsDataURL(new Blob([file.bytes.slice().buffer], { type: file.mimeType }))
      })
      if (!this.socialImages.has(id) || this.destroyed || this.deviceIdentity().key !== deviceKey) { this.cancelSocialImage(id); return }
      ui.imageProgress = 'Uploading your photo…'; this.refreshSocialImageView(key)
      this.send('lumiphone:social_photo_upload', { ...job.context, deviceOwnerActorId: job.owner, requestId: id, app, ...(job.targetServer !== undefined ? { targetServer: job.targetServer } : {}), dataUrl, filename: file.name })
    } catch (error) { this.handleSocialImage({ type: 'lumiphone:error', requestId: id, error: error instanceof Error ? error.message : 'Could not upload this photo.' }) }
  }

  private renderSocial(app: SocialApp): HTMLDivElement {
    const key = `${this.deviceIdentity().key}:${app}`, owner = this.currentDeviceOwnerActorId()
    let ui = this.socialSessions.get(key)
    if (!ui) { ui = {}; this.socialSessions.set(key, ui) }
    return renderSocialView({ state: this.state!, owner, app, ui, gallery: this.gallery, npcBank: this.npcBank,
      bankGroups: this.npcBankGroups, page: (title, subtitle) => this.page(title, subtitle), render: () => this.render(false), home: () => this.home(),
      photos: () => { this.requestGallery('chat'); this.render(false) },
      generateParticipants: serverId => {
        if (ui!.pending) return
        ui!.error = undefined; ui!.status = 'Finding people for this server…'
        const id = this.send('lumiphone:social_participants_generate', { serverId }); ui!.pending = id; this.socialRequests.set(id, key); this.render(false)
      },
      dmSend: (accountId, text, threadId) => {
        if (ui!.dmBusy || !text.trim()) return
        ui!.dmBusy = true; ui!.dmError = undefined
        const id = this.send('lumiphone:social_dm_send', { app, accountId, text, threadId }); this.socialDmRequests.set(id, { key, accountId }); this.render(false)
      },
      generatePhoto: prompt => {
        if (!prompt.trim() || ui!.imageBusy || ui!.pending) return
        const id = this.beginSocialImage(key, app, 'Making your photo…')
        this.send('lumiphone:social_photo_generate', { requestId: id, app, scene: prompt.trim(), aspect: app === 'instagram' ? '1:1' : '4:3' })
      },
      uploadPhoto: () => { void this.uploadSocialImage(key, app) },
      uploadServerPicture: serverId => { void this.uploadSocialImage(key, 'discord', serverId || '') },
      manageStickers:()=>{const installed=pocketAppInstalled(normalizeLauncherLayout(this.state?.launcherLayouts?.[owner]),'stickers');if(installed){this.nativeUI.panels.stickers='packs';this.openPocket({app:'stickers'})}else this.openPocket({app:'appstore'})},
      searchGifs: query => new Promise<SocialGif[]>((resolve,reject) => {
        const id = this.send('lumiphone:social_gif_search', { app, query })
        const timer = setTimeout(() => { this.socialGifRequests.delete(id); reject(new Error('Tenor took too long. Try again.')) }, 15000)
        this.socialGifRequests.set(id, { resolve,reject,timer })
      }),
      cancelPhoto: () => { if (ui!.imageRequestId) this.cancelSocialImage(ui!.imageRequestId) },
      cancel: () => { if (ui!.pending) this.send('lumiphone:social_cancel', { app, operationRequestId: ui!.pending }) },
      request: input => {
        if (ui!.pending) return
        ui!.error = undefined; ui!.status = input.action === 'refresh' ? 'Refreshing…' : 'Saving…'; ui!.refreshing = input.action === 'refresh'
        const id = this.send(input.action === 'refresh' ? 'lumiphone:social_refresh' : 'lumiphone:social_mutate', { ...input })
        ui!.pending = id; this.socialRequests.set(id, key); if (input.action === 'refresh') this.socialRequestModes.set(id, 'refresh'); this.render(false)
      },
    })
  }

  private renderStore(): HTMLDivElement {
    const key = this.deviceIdentity().key, owner = this.currentDeviceOwnerActorId()
    let ui = this.storeSessions.get(key)
    if (!ui) { ui = {}; this.storeSessions.set(key, ui) }
    const view = renderAppStoreView({
      layout: normalizeLauncherLayout(this.state!.launcherLayouts?.[owner]), ui,
      page: () => this.page('App Store', 'Pocket apps'), open: app => this.openApp(app),
      onCleanup: cleanup => this.viewCleanups.push(cleanup),
      install: (app, installed, focusKey) => {
        ui!.pending = true; ui!.error = undefined; ui!.focusApp = app; ui!.actionFocus = focusKey || `app:${app}`
        const id = this.send('lumiphone:app_install', { appId: app, installed }); this.storeSaves.set(id, key); this.render(false)
      },
    })
    view.dataset.storeDevice = key
    return view
  }

  private renderHome(): HTMLDivElement {
    const state = this.state!
    const extras: HTMLElement[] = []
    const activity = el('div', 'lp-home-activity')
    const owner = this.currentDeviceOwnerActorId() || pocketPersonaActorId(state)
    const recentNotifications = state.notifications.filter((entry) => !entry.dismissedAt && !entry.read && notificationBelongsToDevice(state, owner, entry.deviceOwnerActorId)).slice(0, 3)
    for (const item of recentNotifications) {
      const receipt = button('', 'lp-home-activity-item')
      receipt.append(el('strong', '', item.title), el('span', '', item.body || item.app), el('span', 'lp-home-activity-arrow', '›'))
      receipt.setAttribute('aria-label', `Open ${item.title}`)
      receipt.addEventListener('click', () => {
        this.send('lumiphone:notification_mark_read', { notificationId: item.id })
        this.openPocket(item.route || { app: item.app })
      })
      activity.appendChild(receipt)
    }
    if (recentNotifications.length) {
      const all = button('View all notifications', 'lp-home-notifications-all')
      all.addEventListener('click', () => this.openPocket({ app: 'notifications' }))
      activity.appendChild(all)
    }
    if (!state.setup.initialized && !state.setup.dismissed && owner === pocketPersonaActorId(state)) {
      const prompt = el('section', 'lp-home-setup')
      prompt.setAttribute('aria-label', 'Set up Pocket')
      prompt.append(el('strong', '', 'Make this phone yours'), el('p', '', 'Ready when you are. Connect a model and choose how Pocket joins your story.'))
      const actions = el('div', 'lp-row')
      const run = button('Run setup', 'lp-button')
      run.addEventListener('click', () => this.showFirstChatSetup(true))
      const skip = button('Skip', 'lp-button lp-button-quiet')
      skip.addEventListener('click', () => { this.send('lumiphone:dismiss_setup'); prompt.remove() })
      actions.append(run, skip); prompt.append(actions); extras.push(prompt)
    }
    if (activity.childElementCount) extras.push(activity)
    const key = this.deviceIdentity().key
    let ui = this.launcherSessions.get(key)
    if (!ui) { ui = {}; this.launcherSessions.set(key, ui) }
    return renderLauncher({
      state, layout: normalizeLauncherLayout(state.launcherLayouts?.[owner]), ui,
      openTracker: id => this.openPocket({ app: 'trackers', trackerId: id, view: 'detail' }),
      onCleanup: cleanup => this.viewCleanups.push(cleanup),
      appIcon: (meta, activate) => this.appIcon(meta, activate),
      open: app => this.openApp(app),
      save: layout => { const id = this.send('lumiphone:save_launcher', { layout }); this.launcherSaves.set(id, key) },
    }, extras)
  }

  private appIcon(meta: typeof APP_META[number], activate?: () => void): HTMLButtonElement {
    const node = el('button', 'lp-app-icon')
    node.type = 'button'
    node.setAttribute('aria-label', meta.label)
    const box = el('span', `lp-app-icon-box lp-icon-${meta.icon}`)
    box.appendChild(launcherIcon(meta.app))
    const owner = this.currentDeviceOwnerActorId() || pocketPersonaActorId(this.state!)
    const unread = meta.app === 'messages'
      ? this.state!.conversations.reduce((sum, conversation) => sum + conversationUnreadForDevice(this.state!, conversation, owner), 0)
      : this.state!.notifications.filter((item) => !item.read && !item.dismissedAt && item.app === meta.app && notificationBelongsToDevice(this.state!, owner, item.deviceOwnerActorId)).length
    if (unread) box.appendChild(el('span', 'lp-app-dot', unread > 99 ? '99+' : String(unread)))
    node.append(box, el('span', 'lp-app-label', meta.label))
    node.addEventListener('click', activate || (() => this.openApp(meta.app)))
    return node
  }

  private datingAction(action:string,payload:Record<string,unknown>={}):void {
    if(action==='cancel_profiles'){
      this.send('lumiphone:dating',{action:'cancel',scope:'profiles'});this.datingProfileRequest='';this.datingUI.profileBusy=false;this.datingUI.profileStatus=this.datingUI.profileAction==='image_check'?'Image inspection cancelled; photo and profile kept':this.datingUI.profileAction==='world'?'World reading cancelled; accepted settings kept':'Profile generation cancelled; saved profiles kept';this.render(false);return
    }
    if(['discover','generate','enrich','self_generate','world','voice_lab','rewrite_item','image_check','relationship_assess'].includes(action)){
      if(this.datingUI.profileBusy)return
      if(this.datingUI.pendingProfile && action!=='discover'){this.datingUI.profileStatus='Review the existing generated profile before creating another';this.render(false);return}
      this.datingUI.profileBusy=true;this.datingUI.profileAction=action;this.datingUI.profileStatus=action==='relationship_assess'?'Assessing this connection (one request)...':action==='image_check'?'Inspecting saved image…':action==='world'?'Reading world evidence…':'Creating profiles…';this.datingUI.profileError='';this.datingProfileAction=action
      this.datingProfileRequest=this.send('lumiphone:dating',{action,...payload});this.render(false);return
    }
    if(action==='cancel'){
      this.send('lumiphone:dating',{action:'cancel',scope:'photos'});this.datingRequest='';this.datingUI.busy=false;this.datingUI.status='Cancelled';this.render(false);return
    }
    if(this.datingUI.busy)return
    this.datingUI.busy=true;this.datingUI.error='';this.datingLastAction=action
    this.datingRequest=this.send('lumiphone:dating',{action,...payload});this.render(false)
  }

  private renderDating():HTMLDivElement {
    if(this.selectedConversationId && this.state?.conversations.some(c=>c.id===this.selectedConversationId && c.channel==='dating'))return this.renderMessages(true)
    const view=renderLumistry({visible:this.expanded,state:this.state!,owner:this.currentDeviceOwnerActorId()||pocketPersonaActorId(this.state!),ui:this.datingUI,generation:Boolean(this.caps?.generation),images:Boolean(this.caps?.imageGen),backgroundEnabled:this.preferences.ambientMessaging!=='off',automaticReplies:this.preferences.autoReplyAfterSend,
      connectionSettings:this.preferences.authoring,connections:this.generation?.connections,saveConnectionSettings:settings=>this.updatePreferences({...this.preferences,authoring:settings}),
      creationConfiguration:{authoring:this.preferences.authoring,generationMode:this.preferences.generationMode,samplers:this.preferences.samplerOverrides},
      openTimeline:id=>this.openPocket({app:'calendar',eventId:id}),action:(action,payload)=>this.datingAction(action,payload),render:()=>this.render(false),back:()=>this.back(),openConversation:id=>this.openPocket({app:'dating',conversationId:id}),gallery:id=>{this.pendingDatingPhoto=id;this.openPocket({app:'gallery'});this.requestGallery('all')}})
    return view
  }

  private nativeAction(app:NativeApp,action:string,data:Record<string,any>={},done?:()=>void):void {
    if(this.nativeBusy[app]&&action!=='cancel')return
    const context=this.activeContext(),id=requestId('native')
    if(app==='stickers'&&action==='generate'){this.nativeUI.stickerPreview=undefined;this.nativeUI.stickerProgress={};this.nativeUI.panels.stickers='create'}
    this.nativeBusy[app]=id;this.nativeErrors[app]='';this.nativeStatus[app]='Working on it…'
    this.nativeRequests.set(id,{app,context:JSON.stringify(context),action,done})
    this.send('lumiphone:native',{...context,requestId:id,app,action,data,deviceOwnerActorId:this.currentDeviceOwnerActorId()})
    this.render(false)
  }

  private renderNative():HTMLDivElement {
    const app=this.currentApp as NativeApp
    if(this.currentDeviceOwnerActorId()!==this.state!.pocketPersonaActorId){const {page,content}=this.page('Your apps','A little world of your own');content.append(el('p','lp-copy','Switch to your own phone to use this app.'));return page}
    return renderNativeApp({app,state:this.state!,ui:this.nativeUI,busy:Boolean(this.nativeBusy[app]),status:this.nativeStatus[app]||'',error:this.nativeErrors[app]||'',images:Boolean(this.caps?.images),imageGeneration:Boolean(this.caps?.imageGen),dismissError:()=>{this.nativeErrors[app]='';this.render(false)},openApp:app=>this.openPocket({app}),page:(title,subtitle)=>this.page(title,subtitle),render:()=>this.render(false),action:(app,action,data,done)=>this.nativeAction(app,action,data,done),
      openConversation:id=>this.openPocket({app:'messages',conversationId:id}),
      gallery:(description,caption,packId,name)=>{this.pendingNativeSticker={description:description.trim(),caption,packId,name};this.openPocket({app:'gallery'});this.requestGallery('all')},
      upload:(description,caption,packId,name)=>{void(async()=>{
        const context=JSON.stringify(this.activeContext())
        try{const files=await this.ctx.uploads.pickFile({accept:['image/png','image/jpeg','image/webp','image/gif'],multiple:false,maxSizeBytes:8*1024*1024}),file=files[0];if(!file||context!==JSON.stringify(this.activeContext()))return
          if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.mimeType)||file.bytes.length>8*1024*1024)throw new Error('Choose a PNG, JPEG, WebP or GIF up to 8 MB.')
          const dataUrl=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('Could not read this sticker.'));reader.readAsDataURL(new Blob([file.bytes.slice().buffer],{type:file.mimeType}))})
          if(context===JSON.stringify(this.activeContext()))this.nativeAction('stickers','upload',{dataUrl,filename:file.name,name:name?.trim()||file.name.replace(/\.[^.]+$/,'')||'New sticker',packId,description:description.trim()||file.name.replace(/\.[^.]+$/,'')||'Sticker',caption})
        }catch(error){this.nativeErrors.stickers=error instanceof Error?error.message:'Could not upload this sticker.';this.render(false)}
      })()},
    })
  }

  private renderSpotify():HTMLDivElement {
    const {page,content}=this.page('Spotify Share','A little song for someone')
    content.classList.add('lp-song-home')
    if(this.currentDeviceOwnerActorId()!==this.state!.pocketPersonaActorId){content.append(el('p','lp-copy','Switch to your own phone to share a song.'));return page}
    const target=el('select','lp-select'),conversations=this.state!.conversations.filter(c=>!c.archived&&conversationVisibleOnDevice(this.state!,c,this.currentDeviceOwnerActorId()))
    target.append(new Option('Choose a conversation',''))
    for(const c of conversations)target.append(new Option(`${c.channel==='dating'?'Lumistry · ':''}${c.title}`,c.id))
    if(!conversations.some(c=>c.id===this.spotifyTarget))this.spotifyTarget=conversations[0]?.id||''
    target.value=this.spotifyTarget
    const key=JSON.stringify([this.activeContext(),this.spotifyTarget])
    if(this.spotifyTarget&&this.spotifyPlayerState?.key!==key)this.loadSpotifyPlayer(this.spotifyTarget)
    const player=this.spotifyPlayerState?.key===key?this.spotifyPlayerState:null
    target.onchange=()=>{this.spotifyTarget=target.value;this.spotifyPlayerState=null;this.render(false)}
    content.append(spotifyPlayer({snapshot:player?.preview?.snapshot,loading:player?.loading||false,canRefresh:Boolean(this.spotifyTarget),error:player?.error,refresh:()=>{if(this.spotifyTarget){this.loadSpotifyPlayer(this.spotifyTarget);this.render(false)}},share:()=>this.showSpotifyShare(this.spotifyTarget)}),fieldBlock('Send to',target),el('p','lp-song-source',conversations.length?'Uses SpotifyControls · preview before sending':'Start a conversation to share your first song.'))
    return page
  }

  private loadSpotifyPlayer(conversationId:string):void {
    const context=this.activeContext(),id=requestId('spotify_player'),key=JSON.stringify([context,conversationId])
    if(this.spotifyPlayerState)this.communityRequests.delete(this.spotifyPlayerState.requestId)
    this.spotifyPlayerState={key,requestId:id,loading:true}
    this.communityRequests.set(id,payload=>{
      if(this.spotifyPlayerState?.requestId!==id||JSON.stringify([this.activeContext(),this.spotifyTarget])!==key)return
      this.spotifyPlayerState={key,requestId:id,loading:false,...(payload.type==='lumiphone:error'?{error:payload.error}:{preview:payload as unknown as SpotifySharePreview})}
      if(this.currentApp==='spotify')this.render(false)
    })
    this.send('lumiphone:spotify_preview',{...context,requestId:id,conversationId})
  }

  private showSpotifyShare(conversationId:string):void {
    const context=this.activeContext(),modal=this.ctx.ui.showModal({title:'Share a song',width:500,maxHeight:700});modal.root.classList.add('lp-media-viewer','lp-attachment-dialog','lp-share-dialog')
    this.applyShareAppearance(modal.root)
    modal.root.addEventListener('keydown',event=>{if(event.key==='Escape'||event.key==='Tab')event.stopPropagation()})
    const body=el('div','lp-settings-section');body.append(el('p','lp-copy','Loading your current song…'));modal.root.append(body)
    const id=requestId('spotify');this.communityRequests.set(id,payload=>{
      if(!modal.root.isConnected)return
      body.replaceChildren()
      if(payload.type==='lumiphone:error'){body.append(el('p','lp-copy',payload.error));return}
      body.append(spotifyShareSheet({preview:payload as any,dismiss:()=>modal.dismiss(),send:spotifyShare=>{const sent=requestId('spotify_send');this.communityRequests.set(sent,result=>{if(result.type==='lumiphone:error')this.showError(result.error);else if(this.activeContext().chatId===context.chatId)this.openPocket({app:'messages',conversationId})});this.send('lumiphone:spotify_send',{...context,requestId:sent,conversationId,spotifyShare})}}))
    });this.send('lumiphone:spotify_preview',{...context,requestId:id,conversationId})
    modal.onDismiss?.(()=>this.communityRequests.delete(id))
  }

  private showPersonaPhoto(conversationId:string,selected?:PersonaPhotoChoice):void {
    const context=this.activeContext(),modal=this.ctx.ui.showModal({title:'Send a photo',width:460,maxHeight:720});modal.root.classList.add('lp-media-viewer','lp-attachment-dialog','pocket-freeform-confirm')
    modal.root.addEventListener('keydown',event=>{if(event.key==='Escape'||event.key==='Tab')event.stopPropagation()})
    modal.root.append(personaPhotoSheet({profile:datingFor(this.state!).self||undefined,galleryAvailable:Boolean(this.caps?.images),selected,dismiss:()=>modal.dismiss(),gallery:draft=>{this.personaPhotoDraft={conversationId,draft};modal.dismiss();this.openPocket({app:'gallery'})},send:(photo,comment,complete)=>{
      const id=requestId('persona_photo');this.communityRequests.set(id,payload=>complete(payload.type==='lumiphone:error'?payload.error:undefined));this.send('lumiphone:persona_photo_send',{...context,requestId:id,conversationId,photo,comment})
    }}))
  }

  private renderSharing():HTMLDivElement {
    const {page,content}=this.page('Screenshots','Share a little context')
    if(this.currentDeviceOwnerActorId()!==this.state!.pocketPersonaActorId){content.append(el('p','lp-copy','Switch to your own phone to share excerpts.'));return page}
    content.append(this.sharingControls());return page
  }

  private sharingControls(target=''):HTMLDivElement {
    const state=this.state!,context=this.activeContext()
    return pocketShareSheet(state,(conversationId,request)=>{
      const id=requestId('share');this.communityRequests.set(id,payload=>{if(payload.type==='lumiphone:error')this.showError(payload.error);else if(this.activeContext().chatId===context.chatId)this.openPocket({app:'messages',conversationId})})
      this.send('lumiphone:share_capture',{...context,requestId:id,conversationId,request,expectedCapture:lumistryCaptureText(createPocketCapture(state,request))})
    },target,this.sharingDraft,this.freeformSession?undefined:request=>{
      const id=requestId('attach_capture');this.communityRequests.set(id,payload=>{if(payload.type==='lumiphone:error')this.showError(payload.error);else this.showFeedback('App excerpt attached to your next roleplay turn.')})
      this.send('lumiphone:attach_capture',{...context,requestId:id,request,expectedCapture:lumistryCaptureText(createPocketCapture(state,request))})
    })
  }

  private renderMessages(dating=false): HTMLDivElement {
    this.viewCleanups.push(() => this.voicePlayer.stop())
    const owner = this.currentDeviceOwnerActorId() || pocketPersonaActorId(this.state!)
    return renderMessagesView({
      dating,
      state: datingDisplayState(this.state!,dating?this.selectedConversationId:undefined), selectedConversationId: this.selectedConversationId,
      renderVoiceMessage: message => this.renderVoiceFor(this.voicePlayer, message, 'dm', false),
      chatTheme:conversationId=>this.showChatTheme(conversationId),
      datingPhotoAction:(conversationId,messageId)=>this.datingAction('message_photo',{conversationId,messageId}),
      datingPhotoAvailable:Boolean(this.caps?.imageGen),datingPhotoBusy:this.datingUI.busy,
      timeskip:conversationId=>this.showTimeskip(conversationId),
      attach:conversationId=>this.showAttachmentMenu(conversationId),
      stickerTray:this.stickerTrayConversationId===this.selectedConversationId?stickerTray({library:nativeFor(this.state!),pack:this.nativeUI.drafts['sticker-tray-pack'],query:this.nativeUI.drafts['sticker-tray-query'],remember:(pack,query)=>{this.nativeUI.drafts['sticker-tray-pack']=pack;this.nativeUI.drafts['sticker-tray-query']=query},busy:Boolean(this.nativeBusy.stickers),send:id=>this.nativeAction('stickers','send',{id,conversationId:this.selectedConversationId},()=>{this.stickerTrayConversationId='';this.render(false);queueMicrotask(()=>this.screen.querySelector<HTMLTextAreaElement>('[data-pocket-composer]')?.focus())}),close:()=>{this.stickerTrayConversationId='';this.render(false);queueMicrotask(()=>this.screen.querySelector<HTMLTextAreaElement>('[data-pocket-composer]')?.focus())},manage:()=>{this.stickerTrayConversationId='';this.openPocket({app:'stickers'})}}):undefined,
      openPhoto:message=>{
        const modal=this.ctx.ui.showModal({title:`Photo from ${message.senderName}`,width:700,maxHeight:800});modal.root.classList.add('lp-media-viewer')
        const image=el('img');image.src=message.imageUrl!;image.alt=message.text;image.style.cssText='display:block;max-width:100%;max-height:70vh;object-fit:contain';modal.root.append(image)
      },
      deviceOwnerActorId: owner, readOnlyDevice: owner !== pocketPersonaActorId(this.state!),
      selectedMessageId: this.selectedMessageId, scrollToMessageId: this.pendingMessageScrollId,
      preserveThreadScroll: !this.pendingMessageScrollId && this.screen.querySelector<HTMLElement>('[data-pocket-thread]')?.dataset.pocketThread === this.selectedConversationId,
      selectedView: this.selectedConversationView,
      groupDraft: this.groupDrafts.get(`${this.state!.chatId}:${this.state!.characterId}:${this.selectedConversationId || 'new'}`),
      updateGroupDraft: draft => { this.groupDrafts.set(`${this.state!.chatId}:${this.state!.characterId}:${this.selectedConversationId || 'new'}`, draft) },
      groupSaving: Boolean(this.groupSaveRequest),
      saveGroup: (type, payload) => { if (this.groupSaveRequest) return; this.groupSaveDraftKey = `${this.state!.chatId}:${this.state!.characterId}:${this.selectedConversationId || 'new'}`; this.groupSaveRequest = this.send(type, payload) },
      openContacts: () => this.openPocket({ app: 'contacts', view: 'import' }),
      startContactGroup: (title, participants) => {
        const actors = listPocketActors(this.state!)
        this.groupDrafts.set(`${this.state!.chatId}:${this.state!.characterId}:new`, { title, participants: participants.map(id => actors.find(actor => actor.contact?.id === id)?.actorId || id) })
        this.openPocket({ app: 'messages', view: 'group-editor' })
      },
      onCleanup: cleanup => this.viewCleanups.push(cleanup),
      selectionMode: this.conversationSelectionMode, selectedConversationIds: this.selectedConversationIds, deletingConversations: Boolean(this.conversationDeleteRequest),
      setSelectionMode: value => { this.conversationSelectionMode = value; if (!value) this.selectedConversationIds.clear(); this.render(false) },
      toggleConversationSelection: id => { if (this.selectedConversationIds.has(id)) this.selectedConversationIds.delete(id); else this.selectedConversationIds.add(id); this.render(false) },
      selectAllConversations: ids => { for (const id of ids) this.selectedConversationIds.add(id); this.render(false) },
      deleteConversations: (ids, anchor) => this.confirmConversationDeletion(ids, anchor),
      generationAvailable: Boolean(this.caps?.generation), busyConversations: new Map([...this.messageRequests.values()].map((entry) => [entry.conversationId, { speakerContactId: entry.speakerContactId, phase: entry.phase }])),
      selectedGroupSpeakerId: this.groupSpeakerSelections.get(this.selectedConversationId) || 'auto',
      draft: this.messageDrafts.get(this.selectedConversationId) || '',
      updateDraft: (conversationId, value) => { if (value) this.messageDrafts.set(conversationId, value); else this.messageDrafts.delete(conversationId) },
      page: (title, subtitle, action) => this.page(title, subtitle, action),
      empty: (title, copy) => this.empty('messages', title, copy), iconButton,
      selectConversation: (conversationId, view = 'thread') => this.openPocket({ app: 'messages', conversationId: conversationId || undefined, view }),
      openActor: (actorId) => {
        const actor = resolvePocketActor(this.state!, actorId)
        if (actor?.contact) this.openPocket({ app: 'contacts', contactId: actor.contact.id, view: 'detail' })
        else if (actor?.discovered) {
          const requestId = this.send('lumiphone:promote_discovered_actor', { actorId })
          this.actorProfileRequests.set(requestId, { chatId: this.state!.chatId, characterId: this.state!.characterId, route: JSON.stringify(this.router.current) })
        }
      },
      openDirect: (contactId) => this.send('lumiphone:open_direct', { contactId }),
      send: (type, payload) => { this.send(type, payload) },
      generateReply: (conversationId, speakerContactId) => this.generateReply(conversationId, speakerContactId),
      cancelReply: conversationId => {
        this.send('lumiphone:cancel_message_generation', { conversationId })
        for (const [requestId, request] of this.messageRequests) if (request.conversationId === conversationId) this.messageRequests.delete(requestId)
        this.render()
      },
      selectGroupSpeaker: (conversationId, speakerContactId) => {
        if (speakerContactId === 'auto') this.groupSpeakerSelections.delete(conversationId)
        else this.groupSpeakerSelections.set(conversationId, speakerContactId)
        this.render(false)
      },
      composerState: (conversationId, held) => { this.send('lumiphone:composer_state', { conversationId, held }) },
      messageAnyway: (conversationId) => { this.manualMessageOverrides.add(conversationId); this.render(false) },
      manualOverride: this.manualMessageOverrides.has(this.selectedConversationId),
      continueRelay: () => { this.send('lumiphone:continue_relay', { conversationId: this.selectedConversationId }) },
      continueArrival: (conversationId) => { this.send('lumiphone:continue_arrival', { conversationId }) },
      openRoleplay: () => this.close(),
      openTimeline: (eventId) => this.openPocket({ app: 'calendar', eventId }),
      quickstartEvent: dating || isFreeformChat(this.state?.chatId) ? undefined : (conversationId, eventId) => this.quickstartEvent(conversationId, eventId),
      scheduleEventSuggestion: (conversationId, messageId) => this.scheduleEventSuggestion(conversationId, messageId),
      declineEventSuggestion: (conversationId, messageId) => this.declineEventSuggestion(conversationId, messageId),
      showReferenceSheet: (conversationId) => this.showReferenceSheet(conversationId),
      cancelReference: (referenceId) => this.send('lumiphone:cancel_reference', { referenceId }),
      rearmReference: (referenceId) => this.send('lumiphone:rearm_reference', { referenceId }),
      showConversationGenerationInfo: (conversationId) => this.showConversationGenerationInfo(conversationId),
      showOutgoingPrompt: (conversationId) => this.showOutgoingPrompt(conversationId),
      shouldFocusHandoff: (relayId) => {
        if (this.focusedHandoffRelays.has(relayId)) return false
        const relay = this.state?.relays.find((entry) => entry.id === relayId)
        const conversation = relay ? this.state?.conversations.find((entry) => entry.id === relay.conversationId) : null
        if (!relay || (relay.kind === 'arrival' ? conversation?.availability.state !== 'arriving' : conversation?.availability.state !== 'local')) return false
        this.focusedHandoffRelays.add(relayId)
        return true
      },
      showGenerationInfo: (message) => this.showMessageGenerationInfo(message),
      back: () => this.back(),
    })
  }

  private quickstartEvent(conversationId: string, eventId: string): void {
    const event = this.state?.events.find(entry => entry.id === eventId && !entry.completed)
    if (!event) { this.showError('This event is no longer available.'); return }
    const modal = this.ctx.ui.showModal({ title: 'Quickstart event', width: 420, maxHeight: 520 })
    const content = el('div', 'lp-settings-section')
    const time = this.field('Event time', dateTimeLocal(event.start || this.state!.roleplayNow), 'datetime-local')
    content.append(el('strong', '', event.title), el('p', 'lp-copy', 'Move the story clock to this time and generate the event in roleplay using this conversation as context.'), time.label)
    if (event.whenKind !== 'exact') content.append(el('p', 'lp-copy', `This plan has an approximate time (${event.whenText || 'unscheduled'}). Choose the time to begin.`))
    const start = button('Start event in roleplay', 'lp-button lp-button-primary')
    start.disabled = !this.caps?.generation || !this.caps?.sceneSync
    start.addEventListener('click', () => {
      const parsed = new Date(time.input.value)
      if (Number.isNaN(parsed.getTime())) { time.input.reportValidity(); return }
      start.disabled = true
      this.send('lumiphone:quickstart_event', { conversationId, eventId, roleplayNow: parsed.toISOString(), timezoneOffsetMinutes: new Date().getTimezoneOffset() })
      modal.dismiss()
    })
    content.append(start)
    time.input.required = true
    modal.root.append(content)
  }

  private scheduleEventSuggestion(conversationId: string, messageId: string): void {
    const conversation = this.state?.conversations.find((entry) => entry.id === conversationId)
    const message = conversation?.messages.find((entry) => entry.id === messageId)
    const suggestion = message?.eventSuggestion
    if (!conversation || !message || !suggestion || suggestion.status !== 'pending') return
    this.pendingEventSuggestion = { conversationId, messageId, suggestion: structuredClone(suggestion) }
    this.openPocket({ app: 'calendar', eventId: suggestion.updateEventId || '__new__' })
  }

  private declineEventSuggestion(conversationId: string, messageId: string): void {
    const conversation = this.state?.conversations.find((entry) => entry.id === conversationId)
    const message = conversation?.messages.find((entry) => entry.id === messageId)
    const suggestion = message?.eventSuggestion
    if (!suggestion || suggestion.status !== 'pending') return
    this.send('lumiphone:decline_event_suggestion', {
      conversationId,
      messageId,
      suggestionId: suggestion.id,
    })
    requestAnimationFrame(() => {
      const composer = this.screen.querySelector<HTMLTextAreaElement>(`[data-pocket-composer="${CSS.escape(conversationId)}"]`)
      composer?.focus({ preventScroll: true })
      composer?.classList.add('lp-scheduler-composer-focus')
      window.setTimeout(() => composer?.classList.remove('lp-scheduler-composer-focus'), 900)
    })
  }

  private showMessageGenerationInfo(message: import('../types.js').PhoneMessage): void {
    const info = message.generation?.info
    const modal = this.ctx.ui.showModal({ title: 'Generation info', width: 460, maxHeight: 620 })
    const content = el('div', 'lp-settings-section')
    if (!info && message.origin) {
      const selectedSwipe = [...(this.state?.hostSwipeSelections || [])].reverse().find((entry) => entry.hostMessageId === message.origin!.hostMessageId)?.swipeId
      for (const [label, value] of [
        ['Source', 'Main roleplay generation · Pocket Action'],
        ['Host message', message.origin.hostMessageId],
        ['Swipe candidate', String(message.origin.swipeId + 1)],
        ['Candidate state', selectedSwipe === undefined || selectedSwipe === message.origin.swipeId ? 'active' : 'inactive'],
        ['Generation ID', message.origin.generationId || 'not recorded'],
      ]) {
        const row = el('div', 'lp-row-between'); row.append(el('strong', '', label), el('span', 'lp-copy', value)); content.appendChild(row)
      }
      content.appendChild(el('p', 'lp-copy', 'This message was authored by the main RP model and persisted through Pocket Action. Retry is intentionally not offered here because rewriting only the phone bubble would diverge from the source RP swipe.'))
    } else if (!info) {
      content.appendChild(el('p', 'lp-copy', `Request ${message.generation?.requestId || 'unknown'} predates detailed diagnostics.`))
    } else {
      for (const [label, value] of [
        ['Speaker', info.speaker], ['Source', `${info.source} · ${info.sourceId}`], ['Source resolution', info.sourceResolution],
        ['Active character used', `${info.activeCharacterUsed ? 'yes' : 'no'} · ${info.activeCharacterId}`], ['Identity', `${info.identityChars} chars`],
        ['Scene snapshot', info.sceneSnapshotStale ? 'stale' : 'current'], ['Context mode', info.contextMode],
        ['Recent RP', `${info.recentCount} messages · ${info.recentChars} chars`], ['Story', `${info.storyCount} facts · ${info.storyChars} chars`],
        ['Phone thread', `${info.threadCount} messages · ${info.threadChars} chars`], ['Generation', `${info.generationMode} · ${info.connectionName} · ${info.model}`],
      ]) {
        const row = el('div', 'lp-row-between'); row.append(el('strong', '', label), el('span', 'lp-copy', value)); content.appendChild(row)
      }
      if (info.replyDecision) {
        const decision = info.replyDecision
        const row = el('div', 'lp-row-between')
        row.append(el('strong', '', 'Channel decision'), el('span', 'lp-copy', `${decision.rawAction} → ${decision.normalizedAction}${decision.reason ? ` · ${decision.reason}` : ''}${decision.normalizationReason ? ` · ${decision.normalizationReason}` : ''}`))
        content.appendChild(row)
      }
      if (info.groupBatch) {
        for (const [label, value] of [
          ['Group batch', info.groupBatch.id],
          ['Batch position', `${info.groupBatch.position} of ${info.groupBatch.size}`],
          ['Eligible contacts', String(info.groupBatch.eligibleCount)],
        ]) {
          const row = el('div', 'lp-row-between'); row.append(el('strong', '', label), el('span', 'lp-copy', value)); content.appendChild(row)
        }
      }
    }
    modal.root.appendChild(content)
  }

  private applyShareAppearance(root:HTMLElement):void {
    const appearance=this.shell.ownerDocument.defaultView!.getComputedStyle(this.shell)
    for(const key of ['--lp-accent','--lp-bg','--lp-surface','--lp-text','--lp-muted','--lp-border','--lp-outgoing'])root.style.setProperty(key,appearance.getPropertyValue(key))
  }

  private showReferenceSheet(conversationId: string): void {
    const conversation = this.state?.conversations.find((entry) => entry.id === conversationId)
    if (!conversation) return
    const modal = this.ctx.ui.showModal({ title: 'Reference in roleplay', width: 480, maxHeight: 740 })
    modal.root.classList.add('lp-share-dialog','lp-attachment-dialog','lp-reference-dialog')
    const opener=this.screen.querySelector<HTMLElement>('.lp-conversation-menu > summary')
    modal.onDismiss?.(()=>queueMicrotask(()=>{if(opener?.isConnected)opener.focus({preventScroll:true})}))
    this.applyShareAppearance(modal.root)
    modal.root.addEventListener('keydown',event=>{if(event.key==='Escape'||event.key==='Tab')event.stopPropagation()})
    const content = el('div', 'lp-reference-sheet')
    const intro=el('div','lp-reference-intro'),mark=el('span','lp-reference-intro-mark','↗')
    mark.setAttribute('aria-hidden','true');intro.append(mark,el('p','','Take a little context into the next scene.'))
    content.append(intro,el('p','lp-copy','Attach phone context to your next normal RP turn. Pocket waits for your message; nobody’s scene presence changes.'))
    const modes=el('fieldset','lp-reference-modes');modes.append(el('legend','','What should Pocket attach?'));content.append(modes)
    let scope: 'conversation' | 'recent_messages' | 'selected_messages' = 'conversation'
    const messageInputs: HTMLInputElement[] = []
    const attach = button('Attach to next RP turn', 'lp-button lp-button-primary'),selection=el('fieldset','lp-reference-selection'),choices=el('div','lp-reference-message-list lp-clipping-list'),count=el('span','lp-selection-count'),clear=button('Clear selection','lp-share-clear'),summary=el('p','lp-copy')
    selection.append(el('legend','','Choose messages'));const toolbar=el('div','lp-clipping-toolbar');toolbar.append(count,clear);selection.append(toolbar,choices)
    const update = () => {
      for (const input of messageInputs) input.disabled = scope !== 'selected_messages'
      const selected=messageInputs.filter(input=>input.checked).length
      selection.hidden=scope!=='selected_messages';count.textContent=`${selected} of ${messageInputs.length} selected`;clear.disabled=!selected
      attach.disabled = scope === 'selected_messages' && !selected
      summary.textContent=scope==='selected_messages'?`${selected} message${selected===1?'':'s'} will be attached.`:scope==='recent_messages'?'The latest 6 messages will be attached.':'Conversation context and up to 8 recent messages will be attached.'
    }
    const addScope = (value: typeof scope, label: string, description: string) => {
      const row = el('label', 'lp-reference-scope')
      const input = el('input')
      input.type = 'radio'; input.name = `reference-scope-${conversation.id}`; input.value = value; input.checked = scope === value
      input.dataset.referenceScope = value
      input.addEventListener('change', () => { if (input.checked) { scope = value; update() } })
      const copy = el('span', 'lp-grow')
      copy.append(el('strong', '', label), el('span', 'lp-copy', description))
      row.append(input, copy)
      modes.appendChild(row)
    }
    addScope('conversation', 'Current conversation', 'Conversation state, participants, and up to 8 recent messages.')
    addScope('recent_messages', 'Recent messages', 'Only the last 6 messages and minimal conversation context.')
    addScope('selected_messages', 'Selected messages', 'Choose the exact bubbles Pocket should attach.')
    clear.onclick=()=>{for(const input of messageInputs)input.checked=false;update()}
    for (const message of conversation.messages.filter((entry) => entry.sender !== 'system').slice(-12)) {
      const row = el('label', 'lp-reference-message-choice lp-clipping-choice')
      const input = el('input')
      input.type = 'checkbox'; input.value = message.id; input.dataset.referenceMessage = message.id
      input.checked = message.id === this.selectedMessageId
      input.addEventListener('change', update)
      const copy = el('span', 'lp-clipping-copy'),avatar=el('span','lp-clipping-avatar',Array.from(message.senderName||'?')[0])
      avatar.setAttribute('aria-hidden','true')
      copy.append(el('strong', '', message.senderName), el('span', '', message.text||'Photo attachment'))
      row.append(input, avatar, copy)
      choices.appendChild(row)
      messageInputs.push(input)
    }
    if(!messageInputs.length)choices.append(el('p','lp-copy','No messages to select yet.'))
    content.appendChild(selection)
    attach.addEventListener('click', () => {
      const messageIds = messageInputs.filter((input) => input.checked).map((input) => input.value)
      this.send('lumiphone:arm_reference', { conversationId, scope, messageIds })
      modal.dismiss()
    })
    summary.setAttribute('role','status')
    const footer=el('div','lp-share-send lp-reference-footer');footer.append(summary,attach);content.appendChild(footer)
    modal.root.appendChild(content)
    update()
  }

  private showOutgoingPrompt(conversationId: string): void {
    this.send('lumiphone:get_debug_prompt', { conversationId })
  }
  private showOutgoingPromptResult(payload: BackendPayload): void {
    const modal = this.ctx.ui.showModal({ title: 'Outgoing prompt', width: 680, maxHeight: 760 })
    const content = el('div', 'lp-settings-section')
    const debug = payload.debug && typeof payload.debug === 'object' ? payload.debug as BackendPayload : null

    if (!debug) {
      content.appendChild(el('p', 'lp-copy', payload.promptRequestId
        ? `No captured prompt exists for request ${String(payload.promptRequestId)}. Generate a new Pocket reply after installing this debug build.`
        : 'This conversation has no generated Pocket reply to inspect yet.'))
      modal.root.appendChild(content)
      return
    }

    for (const [label, value] of [
      ['Task', String(debug.task || 'unknown')],
      ['Request', String(debug.requestId || payload.promptRequestId || 'unknown')],
      ['Captured', String(debug.capturedAt || 'unknown')],
      ['Message', String(payload.messageId || 'unknown')],
    ]) {
      const row = el('div', 'lp-row-between')
      row.append(el('strong', '', label), el('span', 'lp-copy', value))
      content.appendChild(row)
    }

    const messages = Array.isArray(debug.messages) ? debug.messages : []
    const fullPrompt = messages.map((message: any, index: number) => {
      const role = String(message?.role || 'unknown')
      const body = String(message?.content || '')
      return `[${index + 1}] ${role.toUpperCase()}\n${body}`
    }).join('\n\n' + '─'.repeat(48) + '\n\n')

    const copy = button('Copy full prompt', 'lp-button lp-button-quiet')
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(fullPrompt)
        copy.textContent = '✓ Copied'
        window.setTimeout(() => { copy.textContent = 'Copy full prompt' }, 1_400)
      } catch {
        this.showFeedback('Could not copy the prompt automatically.')
      }
    })
    content.appendChild(copy)

    if (!messages.length) {
      content.appendChild(el('p', 'lp-copy', 'The captured request contained no message array.'))
    } else {
      messages.forEach((message: any, index: number) => {
        const block = el('details', 'lp-channel-diagnostic')
        if (index === 0) block.open = true
        block.appendChild(el('summary', '', `[${index + 1}] ${String(message?.role || 'unknown').toUpperCase()}`))
        const pre = el('pre', 'lp-code-block', String(message?.content || ''))
        pre.style.whiteSpace = 'pre-wrap'
        pre.style.overflowWrap = 'anywhere'
        block.appendChild(pre)
        content.appendChild(block)
      })
    }

    const requestDetails = el('details', 'lp-channel-diagnostic')
    requestDetails.appendChild(el('summary', '', 'Parameters / raw debug metadata'))
    const raw = {
      type: debug.type || '',
      parameters: debug.parameters || {},
      reasoning: debug.reasoning || undefined,
    }
    const pre = el('pre', 'lp-code-block', JSON.stringify(raw, null, 2))
    pre.style.whiteSpace = 'pre-wrap'
    pre.style.overflowWrap = 'anywhere'
    requestDetails.appendChild(pre)
    content.appendChild(requestDetails)

    modal.root.appendChild(content)
  }

  private showConversationGenerationInfo(conversationId: string): void {
    const conversation = this.state?.conversations.find((entry) => entry.id === conversationId)
    if (!conversation) return
    const modal = this.ctx.ui.showModal({ title: 'Conversation diagnostics', width: 500, maxHeight: 680 })
    const content = el('div', 'lp-settings-section')
    const generated = conversation.messages.filter((message) => message.generation).slice(-5)
    const reference = [...(this.state?.references || [])].reverse().find((entry) => entry.conversationId === conversationId)
    for (const [label, value] of [
      ['Conversation', conversation.title],
      ['Kind', conversation.kind],
      ['Messages', String(conversation.messages.length)],
      ['Generated messages', String(conversation.messages.filter((message) => message.generation).length)],
      ['Latest reference', reference ? `${reference.id} · ${reference.status}` : 'none'],
    ]) {
      const row = el('div', 'lp-row-between'); row.append(el('strong', '', label), el('span', 'lp-copy', value)); content.appendChild(row)
    }
    if (reference) {
      const referenceDetails = el('details', 'lp-channel-diagnostic')
      const detail = el('div', 'lp-handoff-diagnostics')
      for (const row of [
        `Scope: ${reference.scope}`,
        `Messages: ${reference.messages.length}`,
        `Bound user message: ${reference.boundUserMessageId || 'none'}`,
        `Generation: ${reference.injectedGenerationId || 'none'}`,
        `Injected: ${reference.injectedAt || 'no'}`,
        `Serialized: ${reference.serializedReferenceChars || 0} chars`,
        `Consumed message: ${reference.consumedMessageId || 'none'}`,
        reference.error ? `Error: ${reference.error}` : '',
      ].filter(Boolean)) detail.appendChild(el('span', 'lp-copy', row))
      if (reference.serializedReference) detail.appendChild(el('pre', 'lp-code-block', reference.serializedReference))
      referenceDetails.append(el('summary', '', 'Reference diagnostics'), detail)
      content.appendChild(referenceDetails)
    }
    for (const message of generated) {
      const row = button(`${message.senderName} · ${formatTime(message.createdAt)}`, 'lp-button lp-button-quiet')
      row.addEventListener('click', () => { modal.dismiss(); this.showMessageGenerationInfo(message) })
      content.appendChild(row)
    }
    if (!generated.length) content.appendChild(el('p', 'lp-copy', 'No generated Pocket bubbles have diagnostics yet.'))
    modal.root.appendChild(content)
  }

  private confirmConversationDeletion(ids: string[], anchor: HTMLElement): void {
    if (this.conversationDeleteRequest || !this.state || !ids.length) return
    const context = this.activeContext(), body = el('div', 'lp-conversation-delete-confirm'), titles = el('ul')
    for (const id of ids) { const conversation = this.state.conversations.find(thread => thread.id === id); if (conversation) titles.append(el('li', '', conversation.title)) }
    const feedback = el('p', 'lp-copy'); feedback.setAttribute('role', 'alert')
    const remove = button(`Delete ${ids.length} conversation${ids.length === 1 ? '' : 's'}`, 'lp-button lp-button-destructive')
    body.append(el('p', 'lp-copy', 'Delete these Pocket chats and all their messages? Contacts and NPC Bank profiles stay available.'), titles, feedback, remove)
    const sheet = showPocketSheet(anchor, 'Delete conversations?', body, { closeLabel: 'Cancel', onDismiss: () => { this.conversationDeleteDismiss = null } })
    if (!sheet) return
    this.conversationDeleteDismiss = sheet.dismiss
    remove.onclick = () => {
      if (remove.disabled) return
      const id = requestId('delete_conversations'); this.conversationDeleteRequest = id; remove.disabled = true; remove.textContent = 'Deleting…'
      this.communityRequests.set(id, response => {
        this.conversationDeleteRequest = ''
        if (response.type === 'lumiphone:error') { feedback.textContent = response.error; remove.disabled = false; remove.textContent = `Delete ${ids.length} conversation${ids.length === 1 ? '' : 's'}`; this.render(false); return }
        sheet.dismiss()
        if (JSON.stringify(this.activeContext()) !== JSON.stringify(context)) return
        this.conversationSelectionMode = false; this.selectedConversationIds.clear()
        for (const conversationId of ids) { this.messageDrafts.delete(conversationId); this.groupSpeakerSelections.delete(conversationId); this.manualMessageOverrides.delete(conversationId) }
        for (const [key, job] of this.messageRequests) if (ids.includes(job.conversationId)) this.messageRequests.delete(key)
        if (ids.includes(this.selectedConversationId)) this.openPocket({ app: 'messages' }, false)
        else this.render(false)
        this.showFeedback(`${response.deletedCount || ids.length} conversation${ids.length === 1 ? '' : 's'} deleted.`)
      })
      this.send('lumiphone:delete_conversations', { ...context, requestId: id, conversationIds: ids })
    }
  }

  private generateReply(conversationId: string, speakerContactId = ''): void {
    if ([...this.messageRequests.values()].some((entry) => entry.conversationId === conversationId)) return
    const id = requestId('reply')
    this.messageRequests.set(id, { conversationId, speakerContactId, phase: 'pending' })
    this.send('lumiphone:generate_message', { requestId: id, conversationId, speakerContactId })
    if (speakerContactId && speakerContactId !== 'auto') this.groupSpeakerSelections.delete(conversationId)
    this.render()
  }

  private renderContacts(): HTMLDivElement {
    const collectionKey = `${this.state!.chatId}:${this.state!.characterId}:${this.selectedContactView}:${this.selectedContactGroupId}:${this.selectedContactId}`
    const browserKey = `${this.state!.chatId}:${this.state!.characterId}:${this.deviceOwnerActorId}`
    if (!this.contactBrowsers.has(browserKey)) this.contactBrowsers.set(browserKey, {})
    return renderContactsView({
      browser: this.contactBrowsers.get(browserKey),
      state: datingDisplayState(this.state!), selectedContactId: this.selectedContactId, selectedView: this.selectedContactView,
      generationBrief: this.npcBriefs.get(`${this.state!.chatId}:${this.state!.characterId}`) || '',
      updateGenerationBrief: brief => { this.npcBriefs.set(`${this.state!.chatId}:${this.state!.characterId}`, brief) },
      sources: this.contactSources, npcBank: this.npcBank, identityProfiles: this.identityProfiles, capabilities: this.caps,
      selectedGroupId: this.selectedContactGroupId, bankGroups: this.npcBankGroups,
      collectionDraft: this.collectionDrafts.get(collectionKey), collectionSaving: Boolean(this.collectionRequest),
      updateCollectionDraft: draft => { this.collectionDrafts.set(collectionKey, draft) },
      saveCollection: (type, payload) => {
        if (this.collectionRequest) return
        this.collectionRequestKey = collectionKey
        this.collectionRequest = this.send(type, payload)
        this.render(false)
      },
      selectGroup: (groupId, view) => this.openPocket({ app: 'contacts', groupId: groupId || undefined, view }),
      startGroup: (title, participants) => {
        const actors = listPocketActors(this.state!)
        this.groupDrafts.set(`${this.state!.chatId}:${this.state!.characterId}:new`, { title, participants: participants.map(id => actors.find(actor => actor.contact?.id === id)?.actorId || id) })
        this.openPocket({ app: 'messages', view: 'group-editor' })
      },
      page: (title, subtitle, action) => this.page(title, subtitle, action),
      empty: (title, copy) => this.empty('contacts', title, copy),
      operations: this.operations,
      npcDraft: this.npcDraft, previousNpcDraft: this.previousNpcDraft,
      select: (contactId, view = contactId ? 'detail' : 'list', replace = false) => this.openPocket({ app: 'contacts', contactId: contactId || undefined, view }, !replace),
      restorePreviousNpcDraft: () => {
        if (!this.previousNpcDraft) return
        const current = this.npcDraft
        this.npcDraft = this.previousNpcDraft
        this.previousNpcDraft = current
        this.render(false)
      },
      openDirect: (contactId) => this.send('lumiphone:open_direct', { contactId }),
      choosePhoto: (contactId) => this.chooseContactPhoto(contactId),
      uploadPhoto: (contactId) => { void this.uploadAvatarPhoto(contactId) },
      generatePhoto: (contactId) => this.openPocket({ app: 'camera', contactId }),
      generateDraftPhoto: () => this.openPocket({ app: 'camera', draft: true }),
      useSourcePhoto: (contactId) => this.send('lumiphone:set_contact_photo', { contactId, useSource: true }),
      importLorebook: anchor => {
        this.lorebookPicker?.dismiss()
        const context = this.activeContext()
        const dismiss = showLorebookContactPicker(anchor, (type, payload, progress) => new Promise((resolve, reject) => {
          const id = requestId('lorebook_contacts')
          if (progress) this.lorebookProgress.set(id, progress)
          this.communityRequests.set(id, response => {
            this.lorebookProgress.delete(id)
            if (type === 'lumiphone:lorebook_contacts_extract') this.recordOperationProgress({ task: 'npc-contact', requestId: id, phase: response.type === 'lumiphone:error' ? 'error' : 'complete', message: response.type === 'lumiphone:error' ? response.error : 'NPC review ready' })
            if (response.type === 'lumiphone:error') reject(new Error(response.error))
            else if (this.activeContext().chatId !== context.chatId || this.activeContext().characterId !== context.characterId) reject(new Error('The active chat changed. Reopen lorebook import.'))
            else resolve(response)
          })
          this.send(type, { ...context, ...payload, requestId: id })
        }))
        if (dismiss) this.lorebookPicker = { dismiss, scope: `${this.state?.chatId}:${this.state?.characterId}:${JSON.stringify(this.router.current)}` }
      },
      requestSources: () => {
        if (this.contactSourcesRequested) return
        this.contactSourcesRequested = true
        this.send('lumiphone:list_contact_sources')
      },
      send: (type, payload) => { this.send(type, payload) }, showError: (message) => this.showError(message),
    })
  }

  private async uploadAvatarPhoto(contactId = '__draft__'): Promise<void> {
    const context = this.activeContext(), draft = this.npcDraft
    if (this.cameraBusy) { this.showFeedback('Stop the current photo generation before uploading an avatar.'); return }
    if (contactId === '__draft__' && !draft) return
    try {
      const files = await this.ctx.uploads.pickFile({ accept: ['image/*', '.png', '.jpg', '.jpeg', '.webp', '.gif'], multiple: false, maxSizeBytes: 8 * 1024 * 1024 })
      const file = files[0]; if (!file) return
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.addEventListener('load', () => resolve(String(reader.result || '')), { once: true })
        reader.addEventListener('error', () => reject(reader.error || new Error('Could not read the image.')), { once: true })
        reader.readAsDataURL(new Blob([file.bytes.slice().buffer], { type: file.mimeType }))
      })
      const current = this.activeContext()
      if (this.destroyed || current.chatId !== context.chatId || current.characterId !== context.characterId || (contactId === '__draft__' && draft !== this.npcDraft)) return
      if (contactId !== '__draft__' && !this.state?.contacts.some(contact => contact.id === contactId)) return
      this.openPocket(contactId === '__draft__' ? { app: 'camera', draft: true } : { app: 'camera', contactId })
      this.cameraPreview = dataUrl; this.cameraImageId = ''; this.cameraReady = true; this.cameraFocus = { x: 50, y: 50 }
      this.cameraProgress = 'Uploaded photo ready. Frame it, then choose Use photo.'
      this.render(false)
    } catch (error) { this.showError(error instanceof Error ? error.message : 'Could not upload this avatar.') }
  }

  private chooseContactPhoto(contactId = '__draft__'): void {
    if (contactId === '__draft__' && !this.npcDraft) return
    this.pendingWallpaperSelection = null
    this.pendingContactPhotoDraft = contactId === '__draft__' ? this.npcDraft : null
    this.pendingWallpaperTarget = 'contact-avatar'
    this.pendingContactPhotoId = contactId
    this.requestGallery('all')
    this.openPocket({ app: 'gallery' })
  }
  private requestGallery(scope: string, offset = 0): void {
    if (scope !== this.galleryScope) this.gallery = { data: [], total: 0 }
    this.galleryScope = scope
    this.galleryLoading = true
    this.galleryRequestId = requestId('gallery-list')
    this.send('lumiphone:gallery_list', { scope, offset, requestId: this.galleryRequestId })
    if (this.currentApp === 'gallery') this.render(false)
  }

  private renderGallery(): HTMLDivElement {
    const { page, content } = this.page('Gallery', `${this.gallery.total} assets`, { label: 'Refresh', callback: () => this.requestGallery(this.galleryScope, this.gallery.offset || 0) })
    const chips = el('div', 'lp-chipbar')
    for (const [scope, label] of [['chat', 'This chat'], ['character', 'Character'], ['phone', 'Pocket'], ['all', 'All']] as const) {
      const chip = button(label, 'lp-chip')
      chip.setAttribute('aria-pressed', String(this.galleryScope === scope))
      chip.addEventListener('click', () => this.requestGallery(scope))
      chips.appendChild(chip)
    }
    content.appendChild(chips)
    if (!this.caps?.images) {
      content.appendChild(this.empty('gallery', 'Gallery access is off', 'Grant Images permission from Settings to browse Lumiverse assets.'))
      return page
    }
    const grid = el('div', 'lp-gallery-grid')
    for (const item of this.gallery.data) {
      const tile = el('button', 'lp-gallery-item')
      tile.type = 'button'
      tile.setAttribute('aria-label', `Open photo: ${item.filename || 'Gallery image'}`)
      tile.dataset.selected = String(item.id === this.selectedGalleryImageId)
      if (item.id === this.selectedGalleryImageId) tile.setAttribute('aria-current', 'true')
      const image = el('img')
      image.loading = 'lazy'
      image.src = item.thumbnailUrl || item.url
      image.alt = item.filename || 'Gallery image'
      image.addEventListener('error', () => {
        tile.dataset.missing = 'true'
        image.replaceWith(el('span', 'lp-gallery-missing', 'Image unavailable'))
      }, { once: true })
      tile.append(image, el('span', 'lp-gallery-meta', item.filename || formatDate(item.createdAt * 1000)))
      tile.addEventListener('click', () => this.inspectImage(item))
      grid.appendChild(tile)
    }
    content.appendChild(grid)
    const offset = this.gallery.offset || 0, limit = this.gallery.limit || GALLERY_PAGE_SIZE
    const pagination = el('nav', 'lp-gallery-pagination lp-actions'); pagination.setAttribute('aria-label', 'Gallery pages')
    const previous = button('Previous', 'lp-button lp-button-quiet'), next = button('Next', 'lp-button lp-button-quiet')
    previous.disabled = this.galleryLoading || offset === 0
    next.disabled = this.galleryLoading || offset + limit >= this.gallery.total
    previous.addEventListener('click', () => this.requestGallery(this.galleryScope, Math.max(0, offset - limit)))
    next.addEventListener('click', () => this.requestGallery(this.galleryScope, offset + limit))
    const range = el('span', 'lp-copy', this.galleryLoading ? 'Loading images…' : this.gallery.total ? `${offset + 1}–${offset + this.gallery.data.length} of ${this.gallery.total}` : '0 images')
    range.setAttribute('role', 'status')
    pagination.append(previous, range, next); content.insertBefore(pagination, grid)
    if (!this.gallery.data.length && !this.galleryLoading) content.appendChild(this.empty('gallery', 'Nothing here yet', 'Take a photo with Camera or switch the gallery filter.'))
    return page
  }

  private inspectImage(item: GalleryResult['data'][number]): void {
    const modal=this.ctx.ui.showModal({title:item.filename||'Pocket photo',width:760,maxHeight:820})
    modal.root.classList.add('lp-media-viewer')
    const image=el('img');image.src=item.fullUrl||item.url;image.alt=item.filename||'Pocket photo'
    image.style.cssText='display:block;width:100%;max-height:65vh;object-fit:contain;border-radius:12px;background:#080808'
    const actions=el('div','lp-gallery-actions'),feedback=el('p','lp-wallpaper-result');feedback.setAttribute('role','status')
    if(this.pendingDatingPhoto && this.state && this.currentDeviceOwnerActorId()===this.state.pocketPersonaActorId){
      const use=button('Use as Lumistry photo','lp-button');use.onclick=()=>{this.datingAction('photo_add',{profileId:this.pendingDatingPhoto,imageId:item.id,imageUrl:item.fullUrl||item.url,index:this.datingUI.photoIndex[this.pendingDatingPhoto]||0});this.pendingDatingPhoto='';modal.dismiss();this.openPocket({app:'dating'})};actions.append(use)
    }
    if(this.pendingNativeSticker){const pending=this.pendingNativeSticker,use=button('Review sticker','lp-button');use.onclick=()=>{
      this.pendingNativeSticker=null;modal.dismiss();const drafts=this.nativeUI.drafts
      drafts['edit-sticker-id']='';drafts['edit-sticker-image-id']=item.id;drafts['edit-sticker-image-url']=item.fullUrl||item.url||item.thumbnailUrl||''
      drafts['edit-sticker-name']=pending.name?.trim()||item.filename?.replace(/\.[^.]+$/,'')||'New sticker';drafts['edit-sticker-description']=pending.description;drafts['edit-sticker-caption']=pending.caption;drafts['edit-sticker-pack']=pending.packId||'mine'
      this.nativeUI.panels.stickers='edit';this.openPocket({app:'stickers'})
    };actions.append(use)}
    if(this.personaPhotoDraft){const pending=this.personaPhotoDraft,use=button('Use in Lumistry message','lp-button');use.onclick=()=>{this.personaPhotoDraft=null;modal.dismiss();this.openPocket({app:'dating',conversationId:pending.conversationId});this.showPersonaPhoto(pending.conversationId,{...pending.draft,imageId:item.id,url:item.fullUrl||item.url})};actions.append(use)}
    const chatPhoto=this.chatPhotoSelection
    if(chatPhoto && this.activeContext().chatId===chatPhoto.context.chatId && this.activeContext().characterId===chatPhoto.context.characterId){
      const use=button('Send photo to conversation','lp-button');use.onclick=()=>{
        use.disabled=true
        const id=requestId('chat_photo')
        this.chatPhotoRequests.set(id,payload=>{if(payload.type==='lumiphone:chat_photo_sent'){this.chatPhotoSelection=null;modal.dismiss();if(this.activeContext().chatId===chatPhoto.context.chatId && this.activeContext().characterId===chatPhoto.context.characterId){if(this.messageDrafts.get(chatPhoto.conversationId)===chatPhoto.caption)this.messageDrafts.delete(chatPhoto.conversationId);this.openPocket({app:'messages',conversationId:chatPhoto.conversationId})}}else{feedback.textContent=payload.error||'Photo stopped.';use.disabled=false}})
        this.send('lumiphone:send_chat_photo',{...chatPhoto.context,requestId:id,conversationId:chatPhoto.conversationId,caption:chatPhoto.caption,imageId:item.id})
      };actions.append(use)
    }
    const originatingSelection=this.pendingWallpaperSelection
    const finish=(selection:typeof this.pendingWallpaperSelection)=>{
      if(selection && this.pendingWallpaperSelection===selection){this.pendingWallpaperSelection=null;this.pendingWallpaperTarget=null}
      if (!modal.root.isConnected) return
      modal.dismiss()
      if(selection && this.currentApp==='gallery' && selection.contextKey===this.activeContext().chatId+':'+this.activeContext().characterId)this.openPocket(this.router.settle(selection.route),false)
    }
    if(this.pendingWallpaperTarget==='contact-avatar' && this.pendingContactPhotoId){
      const contactId=this.pendingContactPhotoId,draft=contactId==='__draft__'?this.pendingContactPhotoDraft:null
      const use=button(`Use for ${draft?.name||this.state?.contacts.find(entry=>entry.id===contactId)?.name||'contact'}`,'lp-button lp-button-primary')
      use.onclick=()=>{
        const done=()=>{this.pendingWallpaperTarget=null;this.pendingContactPhotoId='';this.pendingContactPhotoDraft=null;modal.dismiss()}
        if(draft){if(draft!==this.npcDraft){feedback.textContent='That NPC preview changed. Choose its portrait again.';return}
          draft.avatarUrl=item.fullUrl||item.url;draft.avatarSource={kind:'gallery',imageId:item.id};draft.avatarFocus={x:50,y:50};done();this.openPocket({app:'contacts',view:'quick-gen'})
        }else this.runGalleryAction(use,'Saving…','lumiphone:set_contact_photo',{contactId,imageId:item.id,imageUrl:item.fullUrl||item.url},{feedback,complete:done})
      };actions.append(use)
    }else if(this.pendingWallpaperSelection){
      const selection=this.pendingWallpaperSelection,use=button('Set '+wallpaperDestinationLabel(selection),'lp-button lp-button-primary')
      use.onclick=()=>this.runGalleryAction(use,'Saving…','lumiphone:gallery_set_wallpaper',{imageId:item.id,...selection},{feedback,complete:()=>finish(selection)})
      actions.append(use)
    }
    const open=button('Open image','lp-button');open.onclick=()=>window.open(item.fullUrl||item.url,'_blank','noopener,noreferrer')
    const attach=button('Add to current RP chat','lp-button');attach.disabled=!this.caps?.sceneSync
    attach.onclick=()=>this.runGalleryAction(attach,'Adding…','lumiphone:gallery_add_to_chat',{imageId:item.id,imageUrl:item.fullUrl||item.url,filename:item.filename},{feedback})
    const useAs=button('Use as…','lp-button')
    useAs.onclick=()=>{
      const persona=this.activePersona?{id:this.activePersona.id,name:this.activePersona.name}:null
      let sheet:ReturnType<typeof showPocketSheet>
      const choices=wallpaperChoice(persona,(control,destination)=>this.runGalleryAction(control,'Saving…','lumiphone:gallery_set_wallpaper',{imageId:item.id,...destination},{feedback:result,complete:()=>{sheet?.dismiss();finish(originatingSelection)}}))
      const result=el('p','lp-wallpaper-result');result.setAttribute('role','status');choices.append(result)
      const contact=el('select','lp-select');contact.append(new Option('Choose a contact…',''))
      for(const entry of this.state?.contacts||[])contact.append(new Option(entry.name,entry.id))
      const save=button('Set contact photo','lp-button lp-button-quiet');save.disabled=true
      contact.onchange=()=>{save.disabled=!contact.value}
      save.onclick=()=>this.runGalleryAction(save,'Saving…','lumiphone:set_contact_photo',{contactId:contact.value,imageId:item.id,imageUrl:item.fullUrl||item.url},{feedback:result,complete:()=>{sheet?.dismiss();modal.dismiss()}})
      choices.append(disclosure('Contact photo',fieldBlock('Contact',contact),save))
      sheet=showPocketSheet(useAs,'Use photo as',choices)
    }
    actions.append(useAs,attach,open)
    if(item.canDelete){
      const remove=button('Delete photo','lp-button lp-button-quiet')
      remove.onclick=()=>{
        const confirmation=el('div','lp-camera-sheet-fields');confirmation.append(el('p','lp-copy','Permanently delete this Pocket photo? Chats, avatars and wallpapers using it may lose their image.'))
        const keep=button('Keep photo','lp-button'),confirm=button('Permanently delete','lp-button lp-button-danger'),result=el('p','lp-wallpaper-result');result.setAttribute('role','status')
        const sheet=showPocketSheet(remove,'Delete photo?',confirmation);keep.onclick=()=>sheet?.dismiss()
        confirm.onclick=()=>this.runGalleryAction(confirm,'Deleting…','lumiphone:gallery_delete',{imageId:item.id,scope:this.galleryScope,offset:this.gallery.offset||0,confirmed:true},{feedback:result,complete:()=>{sheet?.dismiss();modal.dismiss()}})
        confirmation.append(keep,confirm,result)
      };actions.append(remove)
    }
    modal.root.append(image,actions,feedback)
  }

  private runGalleryAction(buttonNode: HTMLButtonElement, progress: string, type: string, payload: Record<string, unknown>, options: { feedback?: HTMLElement; complete?: () => void } = {}): void {
    const idle = buttonNode.textContent || 'Action'
    const actionRequestId = requestId('gallery')
    buttonNode.disabled = true
    buttonNode.textContent = progress
    if (options.feedback) { options.feedback.setAttribute('role', 'status'); options.feedback.textContent = progress }
    this.galleryActionButtons.set(actionRequestId, { button: buttonNode, idle, ...options })
    this.send(type, { ...payload, requestId: actionRequestId })
  }

  private async chooseImage(target: PocketImageTarget, mode: 'gallery' | 'upload' | 'url'): Promise<void> {
    if (target === 'contact-avatar') return
    if (target.startsWith('persona-') && !this.activePersona?.id) { this.showError('Choose a Persona for this wallpaper.'); return }
    const context = this.activeContext()
    const selection = { target, ...(target==='conversation-chat'?{conversationId:this.selectedConversationId}:{}), ...(target.startsWith('persona-') ? { personaId: this.activePersona!.id, personaName: this.activePersona!.name } : {}), route: structuredClone(this.router.current), contextKey: context.chatId + ':' + context.characterId }
    const refreshOrigin = () => { const active = this.activeContext(); if (this.currentApp === 'settings' && active.chatId === context.chatId && active.characterId === context.characterId) this.render(false) }
    if (mode === 'gallery') {
      this.pendingWallpaperSelection = selection
      this.pendingWallpaperTarget = target
      this.requestGallery('all')
      this.openPocket({ app: 'gallery' })
      return
    }
    if (mode === 'upload') {
      try {
        const files = await this.ctx.uploads.pickFile({ accept: ['image/*', '.png', '.jpg', '.jpeg', '.webp', '.gif'], multiple: false, maxSizeBytes: 8 * 1024 * 1024 })
        const file = files[0]
        if (!file) return
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.addEventListener('load', () => resolve(String(reader.result || '')), { once: true })
          reader.addEventListener('error', () => reject(reader.error || new Error('Could not read the image.')), { once: true })
          reader.readAsDataURL(new Blob([file.bytes.slice().buffer], { type: file.mimeType }))
        })
        const pending = button('Upload wallpaper')
        this.showFeedback('Saving ' + wallpaperDestinationLabel(selection) + '…')
        this.runGalleryAction(pending, 'Saving…', 'lumiphone:upload_wallpaper_asset', { ...selection, dataUrl, filename: file.name }, { complete: refreshOrigin })
      } catch (error) {
        this.showError(error instanceof Error ? error.message : String(error))
      }
      return
    }
    const modal = this.ctx.ui.showModal({ title: 'Use image URL', width: 460, maxHeight: 320 })
    modal.root.classList.add('lp-media-viewer')
    const content = el('div', 'lp-settings-section')
    content.appendChild(el('p', 'lp-copy', 'Use a durable HTTPS image URL. Pocket stores the URL, never a downloaded base64 copy.'))
    const input = el('input', 'lp-input'); input.type = 'url'; input.placeholder = 'https://example.com/wallpaper.jpg'
    const result = el('p', 'lp-wallpaper-result'); result.setAttribute('role', 'status')
    const apply = button('Set ' + wallpaperDestinationLabel(selection), 'lp-button')
    apply.addEventListener('click', () => {
      const url = input.value.trim()
      if (!/^https:\/\//i.test(url)) { this.showError('Enter an HTTPS image URL.'); return }
      this.runGalleryAction(apply, 'Saving…', 'lumiphone:set_wallpaper', { ...selection, source: { kind: 'url', url } }, { feedback: result, complete: () => { modal.dismiss(); refreshOrigin() } })
    })
    content.append(fieldBlock('HTTPS image URL', input), apply, result); modal.root.appendChild(content); input.focus()
  }

  private renderCamera(): HTMLDivElement {
    const page = el('div', 'lp-camera lp-npc-camera')
    page.dataset.captureState = this.cameraBusy ? 'generating' : this.cameraReady ? 'review' : 'compose'
    const contact = this.state!.contacts.find(entry => entry.id === this.cameraContactId)
    const subject = contact || (this.cameraContactId === '__draft__' ? this.cameraNpcDraft : null)
    const nav = el('header', 'lp-nav')
    const back = button('‹ Back', 'lp-nav-action')
    back.addEventListener('click', () => this.back())
    const studioConnected = this.swarmProfile?.source === 'swarm_studio' && this.swarmProfile.status === 'connected'
    const profileLabel = studioConnected ? 'Swarm Studio profile' : 'Lumiverse image settings'
    const title = el('div', 'lp-nav-title', this.cameraContactId ? 'Quick Generate' : 'Camera')
    title.appendChild(el('span', 'lp-nav-subtitle', subject ? `${subject.name} · Contact photo` : profileLabel))
    const gallery = button('Gallery', 'lp-nav-action')
    gallery.addEventListener('click', () => this.openApp('gallery'))
    nav.append(back, title, gallery)
    const controls = el('form', 'lp-content lp-camera-body')
    const mode = el('div', 'lp-camera-mode', 'ϟ AUTO')
    mode.append(el('span', '', 'POCKET'), el('span', '', this.cameraContactId ? 'PORTRAIT' : 'PHOTO'))
    const viewfinder = el('div', 'lp-npc-viewfinder lp-photo-viewfinder')
    if (this.cameraPreview) {
      const image = el('img')
      image.src = this.cameraPreview
      image.alt = 'Camera preview'
      viewfinder.appendChild(image)
    } else {
      const placeholder = el('div', 'lp-camera-subject')
      const focus = el('div', 'lp-focus-frame')
      focus.append(el('div', 'lp-npc-camera-mark', '+'))
      const copy = el('div', 'lp-npc-camera-copy')
      copy.append(el('strong', '', subject ? `Frame ${subject.name}` : 'Frame a moment'), el('p', '', 'Describe the photo, then tap the shutter.'))
      placeholder.append(focus, copy)
      viewfinder.appendChild(placeholder)
    }
    const prompt = el('textarea', 'lp-textarea')
    prompt.placeholder = 'Describe the photo or moment…'
    prompt.rows = 2
    prompt.maxLength = 12000
    prompt.value = this.cameraDraft.scene
    prompt.addEventListener('input', () => { this.cameraDraft.scene = prompt.value })
    const floating = fieldBlock('Photo description', prompt)
    floating.classList.add('lp-camera-floating-brief')
    floating.hidden = this.cameraReady && !this.cameraBusy
    viewfinder.append(floating)
    const footer = el('div', 'lp-camera-bottom-strip')
    const optionRow = el('div', 'lp-camera-option-basics')
    const enhanceLabel = el('label', 'lp-camera-enhance')
    const enhance = el('input')
    enhance.type = 'checkbox'
    enhance.checked = this.cameraDraft.enhance ?? this.preferences.sceneEnhancer
    enhance.addEventListener('change', () => { this.cameraDraft.enhance = enhance.checked })
    enhanceLabel.append(enhance, el('span', 'lp-copy', 'Enhance scene description'))
    const source = el('div', 'lp-camera-profile-status')
    source.append(el('strong', '', this.swarmProfile?.source === 'swarm_studio' ? `Swarm Studio · ${this.swarmProfile.status}` : 'Lumiverse image settings'))
    source.append(el('small', '', subject ? `Portrait subject: ${subject.name}. ${studioConnected ? `Studio's generation recipe is used, but the active RP character identity is excluded; portrait identity stays ${subject.name}.` : 'Uses the portrait description below.'}` : studioConnected ? 'Uses the active Swarm Studio generation profile.' : 'Uses your active image profile.'))
    optionRow.append(enhanceLabel, source)
    const makeChoice = (label: string, values: Array<[string, string]>, value: string, update: (value: string) => void) => {
      const select = el('select', 'lp-select')
      for (const [id, name] of values) { const option = el('option', '', name); option.value = id; option.selected = id === value; select.append(option) }
      select.addEventListener('change', () => update(select.value))
      return fieldBlock(label, select)
    }
    const purpose = makeChoice('Subject', this.cameraContactId ? [[this.cameraOptions.purpose, subject?.name || 'Contact']] : [['scene', studioConnected ? 'Scene · active character' : 'Scene · character and persona'], ['character', this.state!.characterName], ['persona', this.state!.pocketPersona.displayName || 'Persona']], this.cameraOptions.purpose, value => { this.cameraOptions.purpose = value })
    const aspect = makeChoice('Framing', [['', 'Profile default'], ['1:1', 'Square · avatar'], ['3:4', 'Portrait'], ['4:3', 'Landscape'], ['9:16', 'Tall'], ['16:9', 'Wide']], this.cameraOptions.aspect, value => { this.cameraOptions.aspect = value })
    const connection = makeChoice('Image connection', [['', 'Profile default'], ...this.imageConnections.map(entry => [entry.id, entry.name] as [string, string])], this.cameraOptions.connectionId, value => { this.cameraOptions.connectionId = value })
    const model = el('div', 'lp-model-combobox')
    const mountModel = () => {
      modelHandle?.destroy()
      modelHandle = this.ctx.components.mountModelCombobox(model, { value: this.cameraOptions.model, connection: { kind: 'image', id: this.cameraOptions.connectionId || (!studioConnected ? this.preferences.manualVisualProfile.connectionId : '') || undefined }, placeholder: studioConnected ? 'Use Studio checkpoint' : 'Use native checkpoint', onChange: value => { this.cameraOptions.model = value } })
    }
    let modelHandle: ReturnType<typeof this.ctx.components.mountModelCombobox> | undefined
    this.viewCleanups.push(() => modelHandle?.destroy())
    connection.querySelector('select')?.addEventListener('change', () => { this.cameraOptions.model = ''; mountModel() })
    const nativeSettings = button(studioConnected ? 'Lumiverse image settings (native mode)' : 'Lumiverse image settings', 'lp-button lp-button-quiet')
    nativeSettings.addEventListener('click', () => { nativeSettings.closest('dialog')?.close(); this.close(); this.send('lumiphone:open_native_image_settings', {}) })
    const pipelineCopy = el('p', 'lp-copy', studioConnected ? 'Studio owns this request: connection, checkpoint, recipe, reference conditioning and LoRA stack come from the active Studio profile. Per-photo controls are explicit overrides; Pocket manual defaults and Lumiverse native LoRAs are not mixed in.' : 'Without saved or per-photo overrides, use Lumiverse presets, workflow and LoRA stack. Connection/checkpoint overrides use direct generation. Set saved defaults in Pocket Settings.')
    const shutterRow = el('div', 'lp-shutter-row')
    const shutterAction = el('div', 'lp-camera-shutter-action')
    const shutter = el('button', 'lp-shutter')
    shutter.type = 'submit'
    shutter.disabled = !this.cameraBusy && (!this.caps?.imageGen || Boolean(this.cameraContactId && !subject))
    shutter.dataset.busy = String(this.cameraBusy)
    const album = button('Gallery', 'lp-nav-action')
    album.addEventListener('click', () => this.openApp('gallery'))
    album.classList.add('lp-camera-album')
    album.setAttribute('aria-label', 'Open photo gallery')
    if (this.cameraPreview) { const thumb = el('img'); thumb.src = this.cameraPreview; thumb.alt = ''; album.replaceChildren(thumb) }
    else album.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.5"/><path d="m4 18 6-6 4 4 3-3 4 5"/></svg>'
    shutterAction.append(el('span', 'lp-camera-shutter-label', this.cameraBusy ? 'Tap to stop' : this.cameraReady ? 'Retake' : 'Capture'))
    shutterRow.append(album, shutter, shutterAction)
    const progress = el('div', 'lp-camera-progress', this.cameraProgress || (!this.caps?.imageGen ? 'Grant Image Generation permission in Settings' : ''))
    progress.setAttribute('role', 'status'); progress.setAttribute('aria-live', 'polite')
    const optionsDrawer = button('Camera options', 'lp-camera-options-chip')
    const optionFields = el('div', 'lp-camera-sheet-fields')
    const modelRow = el('div', 'lp-field'); modelRow.append(el('div', 'lp-label', 'Checkpoint override'), model)
    const profileDetail = el('p', 'lp-copy lp-camera-profile-detail', studioConnected ? (this.swarmProfile?.checkpoint ? `Studio checkpoint: ${this.swarmProfile.checkpoint}` : 'Studio chooses the checkpoint when the request is resolved.') : (this.swarmProfile?.checkpoint ? `Profile checkpoint: ${this.swarmProfile.checkpoint}` : 'The active Lumiverse workflow chooses the checkpoint.'))
    const advanced = disclosure('Advanced image settings', connection, modelRow, profileDetail, pipelineCopy, nativeSettings)
    advanced.classList.add('lp-camera-advanced')
    optionFields.append(purpose, aspect, optionRow, advanced)
    optionsDrawer.addEventListener('click', () => { showPocketSheet(optionsDrawer, 'Camera options', optionFields); mountModel() })
    footer.append(el('p', 'lp-camera-caption', this.cameraContactId ? 'PORTRAIT' : 'PHOTO'), shutterRow, progress, optionsDrawer)
    if (this.cameraContactId && this.cameraReady && !this.cameraBusy) {
      const use = button('Use photo', 'lp-button lp-camera-accept')
      use.disabled = !subject || (this.cameraContactId === '__draft__' && this.npcDraft !== this.cameraNpcDraft)
      use.addEventListener('click', async () => {
        const contactId = this.cameraContactId
        const draft = this.npcDraft
        use.disabled = true
        use.textContent = 'Framing…'
        try {
          const croppedDataUrl = await cropAvatarPhoto(this.cameraPreview, { ...this.cameraFocus })
          if (!use.isConnected || contactId !== this.cameraContactId || draft !== this.npcDraft) return
        if (this.cameraContactId === '__draft__') {
          if (!this.npcDraft || this.npcDraft !== this.cameraNpcDraft) return
          const uploadId = requestId('avatar')
          this.pendingAvatarDraft = { requestId: uploadId, draft: this.npcDraft }
          this.send('lumiphone:upload_avatar', { croppedDataUrl, requestId: uploadId })
        } else this.runGalleryAction(use, 'Applying…', 'lumiphone:set_contact_photo', { contactId: this.cameraContactId, imageId: this.cameraImageId || undefined, imageUrl: this.cameraPreview, croppedDataUrl, focus: { x: 50, y: 50 } })
        } catch (error) { use.disabled = false; use.textContent = 'Use photo'; this.showFeedback(error instanceof Error ? error.message : 'Could not frame this photo.') }
      })
      const crop = el('div', 'lp-avatar-framing')
      const preview = el('img'); preview.src = this.cameraPreview; preview.alt = 'Contact avatar framing'; preview.style.objectPosition = `${this.cameraFocus.x}% ${this.cameraFocus.y}%`
      crop.append(preview)
      const framing = el('div', 'lp-avatar-framing-controls')
      for (const [axis, label] of [['x', 'Horizontal focus'], ['y', 'Vertical focus']] as const) {
        const slider = el('input'); slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = String(this.cameraFocus[axis]); slider.addEventListener('input', () => { this.cameraFocus[axis] = Number(slider.value); preview.style.objectPosition = `${this.cameraFocus.x}% ${this.cameraFocus.y}%` })
        framing.append(fieldBlock(label, slider))
      }
      const frame = button('Avatar framing', 'lp-camera-options-chip')
      const frameFields = el('div', 'lp-camera-sheet-fields'); frameFields.append(crop, framing)
      frame.addEventListener('click', () => showPocketSheet(frame, 'Avatar framing', frameFields))
      const review = el('div', 'lp-camera-review-actions')
      review.append(el('span', 'lp-copy', 'Ready for ' + (subject?.name || 'this contact')), frame, use)
      footer.append(review)
    }
    if (subject && !this.cameraReady && !('avatarUrl' in subject && subject.avatarUrl)) {
      const skip = button(this.cameraBusy ? 'Skip portrait generation' : 'Continue without a new photo', 'lp-button lp-button-quiet'); skip.onclick = () => { if (this.cameraBusy) this.send('lumiphone:camera_cancel', { requestId: this.cameraRequestId }); this.cameraBusy = false; this.cameraRequestId = ''; this.back() }; footer.prepend(skip)
    }
    if (this.cameraVariants.length) {
      const variants = el('div', 'lp-portrait-variants'); variants.setAttribute('role', 'group'); variants.setAttribute('aria-label', 'Generated portrait choices')
      for (const [index, item] of this.cameraVariants.entries()) { const choose = button('', 'lp-portrait-choice'); choose.disabled = this.cameraBusy; choose.setAttribute('aria-label', `Choose generated image ${index + 1}`); choose.setAttribute('aria-pressed', String(item.id === this.cameraImageId)); const image = el('img'); image.src = item.url; image.alt = ''; choose.append(image); choose.onclick = () => { this.cameraImageId = item.id; this.cameraPreview = item.url; this.cameraReady = true; this.render(false) }; variants.append(choose) }
      footer.prepend(variants)
    }
    controls.append(mode, viewfinder, footer)
    shutter.setAttribute('aria-label', this.cameraBusy ? 'Stop generating photo' : this.cameraReady ? 'Retake photo' : 'Take photo')
    controls.addEventListener('submit', (event) => {
      event.preventDefault()
      const scene = inputValue(prompt)
      if (this.cameraBusy) {
        this.send('lumiphone:camera_cancel', { requestId: this.cameraRequestId })
        this.cameraRequestId = ''
        this.cameraBusy = false
        this.cameraReady = false
        this.cameraProgress = 'Cancelled'
        this.render()
        return
      }
      if (this.cameraReady) { this.cameraReady = false; this.cameraProgress = ''; this.render(false); return }
      if (!scene) { prompt.focus(); return }
      this.cameraRequestId = requestId('camera')
      this.cameraBusy = true
      this.cameraReady = false
      this.cameraProgress = 'Sending scene to camera…'
      this.send('lumiphone:camera_generate', { requestId: this.cameraRequestId, scene, enhance: enhance.checked, ...this.cameraOptions, contactId: this.cameraContactId && this.cameraContactId !== '__draft__' ? this.cameraContactId : undefined, subject: this.cameraNpcDraft?.phoneProfile?.appearance || this.cameraNpcDraft?.identityBrief })
      this.render()
    })
    page.append(nav, controls)
    return page
  }

  private renderNotes(): HTMLDivElement {
    const state = this.state!
    const selected = state.notes.find((item) => item.id === this.selectedNoteId)
    if (this.selectedNoteId === '__new__' || selected) return this.renderNoteEditor(selected || null)
    const { page, content } = this.page('Notes', `${state.notes.length} journal entries`, { label: 'New', callback: () => this.openPocket({ app: 'notes', noteId: '__new__' }) })
    const sorted = [...state.notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    for (const note of sorted) {
      const card = button('', 'lp-card lp-note-card')
      card.dataset.clickable = 'true'
      card.dataset.pinned = String(note.pinned)
      const head = el('div', 'lp-row-between')
      head.append(el('h3', 'lp-title', note.title), el('span', 'lp-copy', formatDate(note.updatedAt)))
      const preview = el('p', 'lp-copy lp-note-preview', note.body || 'Empty note')
      card.append(head, preview)
      card.appendChild(el('span', 'lp-eyebrow', [note.pinned ? '◆ Pinned' : '', note.author, note.mood].filter(Boolean).join(' · ')))
      card.addEventListener('click', () => this.openPocket({ app: 'notes', noteId: note.id }))
      content.appendChild(card)
    }
    if (!state.notes.length) content.appendChild(this.empty('notes', 'The journal is blank', 'You or the character can write the first entry.'))
    return page
  }

  private renderNoteEditor(note: PhoneNote | null): HTMLDivElement {
    const { page, content } = this.page(note ? 'Edit Note' : 'New Note', note?.mood || 'Character journal', { label: 'Save', callback: () => save() })
    const title = el('input', 'lp-input')
    title.placeholder = 'Title'
    title.value = note?.title || ''
    const mood = el('input', 'lp-input')
    mood.placeholder = 'Mood or tag'
    mood.value = note?.mood || ''
    const body = el('textarea', 'lp-textarea')
    content.classList.add('lp-note-editor'); title.classList.add('lp-note-title'); body.classList.add('lp-note-body')
    title.setAttribute('aria-label', 'Title'); mood.setAttribute('aria-label', 'Mood or tag'); body.setAttribute('aria-label', 'Journal entry')
    body.placeholder = 'Write a memory, thought, or journal entry…'
    body.value = note?.body || ''
    const pinRow = el('label', 'lp-row-between lp-card')
    pinRow.append(el('span', 'lp-title', 'Pin for model memory'))
    const pinned = el('input')
    pinned.type = 'checkbox'
    pinned.checked = note?.pinned || false
    pinRow.appendChild(pinned)
    const save = () => {
      this.send('lumiphone:action', { action: 'note', payload: { id: note?.id, title: inputValue(title), body: body.value, mood: inputValue(mood), pinned: pinned.checked } })
      this.back()
    }
    content.append(title, mood, body, pinRow)
    if (note) {
      const remove = button('Delete note', 'lp-button lp-button-danger')
      remove.addEventListener('click', () => {
        this.send('lumiphone:delete', { kind: 'note', id: note.id })
        this.back()
      })
      content.appendChild(remove)
    }
    return page
  }

  private appReviewControl(task: 'weather-week' | 'timeline-review', label: string, type: string): HTMLElement {
    return renderAppReviewControl({
      chatId: this.state!.chatId, characterId: this.state!.characterId, canGenerate: Boolean(this.caps?.generation),
      operations: this.operations, scopes: this.appReviewScopes,
      send: (type, payload) => this.send(type, payload), progress: operation => this.recordOperationProgress(operation), render: () => this.render(false),
    }, task, label, type)
  }

  private renderWeather(editing = false): HTMLDivElement {
    const weather = this.state!.weather
    const { page, content } = this.page('Weather', weather.location, { label: editing ? 'Save' : 'Edit', callback: () => {
      if (editing) save()
      else {
        const editor = this.renderWeather(true)
        editor.classList.add('lumiphone-app-view')
        editor.dataset.pocketApp = 'weather'
        page.replaceWith(editor)
      }
    } })
    const hero = el('div', 'lp-weather-hero')
    const top = el('div', 'lp-weather-hero-top')
    top.append(el('div', 'lp-weather-condition', weather.condition), el('div', 'lp-copy', weather.location))
    const temp = el('div', 'lp-weather-temp', `${weather.temperature}°${weather.unit}`)
    const bottom = el('div', 'lp-weather-hero-bottom')
    bottom.append(el('span', 'lp-weather-stat', `↑ ${weather.high}°`), el('span', 'lp-weather-stat', `↓ ${weather.low}°`), el('span', 'lp-weather-updated', weather.updatedAt ? `Updated ${formatTime(weather.updatedAt)}` : ''))
    hero.append(top, weatherGlyph(weather.condition), temp, bottom)
    hero.dataset.condition = weatherConditionKind(weather.condition)
    const fields = el('div', 'lp-fields')
    const location = this.field('Location', weather.location)
    const condition = this.field('Condition', weather.condition)
    const temperature = this.field('Temperature', String(weather.temperature), 'number')
    const unit = el('select', 'lp-select')
    for (const value of ['C', 'F']) {
      const option = el('option', '', `°${value}`)
      option.value = value
      option.selected = weather.unit === value
      unit.appendChild(option)
    }
    const unitLabel = el('label', 'lp-label', 'Unit')
    unitLabel.appendChild(unit)
    const high = this.field('High', String(weather.high), 'number')
    const low = this.field('Low', String(weather.low), 'number')
    fields.append(location.label, condition.label, temperature.label, unitLabel, high.label, low.label)
    const details = el('textarea', 'lp-textarea')
    details.placeholder = 'Atmosphere and roleplay weather details…'
    details.value = weather.details
    if (editing) content.append(hero, fields, fieldBlock('Atmosphere', details))
    else content.append(hero, el('p', 'lp-weather-note', weather.details || 'Enjoy the day.'), weatherOutlook(weather, this.state!.roleplayNow, this.state!.roleplayTimezoneOffsetMinutes), this.appReviewControl('weather-week', weather.outlook ? 'Refresh story outlook' : 'Build story outlook', 'lumiphone:weather_week'))
    const save = () => { this.send('lumiphone:action', { action: 'weather', payload: {
      location: inputValue(location.input), condition: inputValue(condition.input), temperature: Number(temperature.input.value), unit: unit.value,
      high: Number(high.input.value), low: Number(low.input.value), details: details.value,
    } }); this.render() }
    return page
  }

  private renderCalendar(): HTMLDivElement {
    const state = this.state!
    const selected = state.events.find((item) => item.id === this.selectedEventId)
    if (this.selectedEventId === '__new__' || selected) return this.renderEventEditor(selected || null)
    const { page, content } = this.page('Timeline', formatDate(state.roleplayNow, true), { label: 'Add', callback: () => this.openPocket({ app: 'calendar', eventId: '__new__' }) })
    const nowCard = el('div', 'lp-card')
    const nowField = el('input', 'lp-input')
    nowField.setAttribute('aria-label', isFreeformChat(state.chatId) ? 'Session time' : 'Roleplay time')
    nowField.type = 'datetime-local'
    nowField.value = dateTimeLocal(state.roleplayNow)
    const setNow = button(isFreeformChat(state.chatId) ? 'Set session time' : 'Set roleplay now', 'lp-button')
    setNow.addEventListener('click', () => {
      const parsed = new Date(nowField.value)
      if (!Number.isNaN(parsed.getTime())) this.send('lumiphone:save_roleplay_time', { roleplayNow: parsed.toISOString(), timezoneOffsetMinutes: new Date().getTimezoneOffset() })
    })
    const clockSource = state.roleplayClockSource === 'manual' ? 'Manual'
      : state.roleplayClockSource === 'narrative' ? 'Narrative'
        : 'Legacy / fallback'
    const clockPrecision = state.roleplayClockPrecision && state.roleplayClockPrecision !== 'unknown' ? ` · ${state.roleplayClockPrecision}` : ''
    const clockLabel = state.roleplayClockLabel ? ` · ${state.roleplayClockLabel}` : ''
    nowCard.append(
      el('div', 'lp-eyebrow', isFreeformChat(state.chatId) ? 'Session clock' : 'Roleplay clock'),
      nowField,
      el('p', 'lp-copy', `${clockSource}${clockPrecision}${clockLabel}`),
      setNow,
    )
    content.appendChild(disclosure((isFreeformChat(state.chatId) ? 'Session clock ' : 'Story clock ') + '· ' + formatTime(state.roleplayNow), nowCard))
    const overview = el('div', 'lp-timeline-overview')
    overview.append(el('strong', '', String(state.events.filter(event => !event.completed).length)), el('span', 'lp-copy', 'open beats'), el('strong', '', String(state.events.filter(event => event.completed).length)), el('span', 'lp-copy', 'resolved'))
    content.append(overview)
    if (!isFreeformChat(state.chatId)) content.append(this.appReviewControl('timeline-review', 'Review recent story', 'lumiphone:timeline_review'))
    const timeline = el('div', 'lp-timeline')
    const events = [...state.events].sort((a, b) => Number(a.completed) - Number(b.completed) || (a.completed ? Date.parse(b.start) - Date.parse(a.start) : Date.parse(a.start) - Date.parse(b.start)))
    let section = ''
    for (const event of events) {
      const nextSection = event.completed ? 'Resolved' : isFreeformChat(state.chatId) ? 'In this session' : 'In the story'
      if (section !== nextSection) { section = nextSection; timeline.append(el('h3', 'lp-timeline-section', section)) }
      const row = el('div', 'lp-event')
      row.dataset.completed = String(event.completed)
      const dot = el('span', 'lp-event-dot')
      dot.style.setProperty('--event-color', event.color)
      const card = button('', 'lp-card lp-event-card')
      card.dataset.clickable = 'true'
      card.append(el('div', 'lp-eyebrow', `${event.lane} · ${event.whenText || formatDate(event.start, true)}`), el('h3', 'lp-title', event.title))
      if (event.completed) card.appendChild(el('span', 'lp-status-badge', '✓ Completed'))
      if (event.description) card.appendChild(el('p', 'lp-copy', event.description))
      card.addEventListener('click', () => this.openPocket({ app: 'calendar', eventId: event.id }))
      row.append(dot, card)
      timeline.appendChild(row)
    }
    content.appendChild(timeline)
    if (!events.length) content.appendChild(this.empty('calendar', 'No timeline events', 'Schedule story beats, dates, appointments, or alternate-timeline milestones.'))
    return page
  }

  private renderEventEditor(event: CalendarEvent | null): HTMLDivElement {
    const { page, content } = this.page(event ? 'Edit Event' : 'New Event', isFreeformChat(this.state?.chatId) ? 'Session timeline' : 'Roleplay timeline', { label: 'Save', callback: () => save() })
    page.dataset.pocketEventEditor='true'
    const schedulerSeed = !event || this.pendingEventSuggestion?.suggestion.updateEventId === event.id ? this.pendingEventSuggestion : null
    const suggestion = schedulerSeed?.suggestion || null
    const title = this.field('Title', suggestion?.title || event?.title || '')
    const lane = this.field('Timeline lane', event?.lane || (suggestion ? 'Plans' : 'Main timeline'))
    const whenKindLabel = el('label', 'lp-label', 'Time precision')
    const whenKind = el('select', 'lp-select')
    for (const [value, label] of [['exact', 'Exact date/time'], ['approximate', 'Approximate'], ['relative', 'Relative to story'], ['unscheduled', 'Unscheduled']] as const) {
      const option = el('option', '', label)
      option.value = value
      option.selected = (suggestion?.whenKind || event?.whenKind || 'exact') === value
      whenKind.appendChild(option)
    }
    whenKindLabel.appendChild(whenKind)
    const whenText = this.field('Timeline label', suggestion?.whenText || event?.whenText || (event ? formatDate(event.start, true) : ''))
    const start = this.field('Start', suggestion?.start ? dateTimeLocal(suggestion.start) : event ? dateTimeLocal(event.start) : dateTimeLocal(this.state!.roleplayNow), 'datetime-local')
    const end = this.field('End', suggestion?.end ? dateTimeLocal(suggestion.end) : suggestion?.start ? dateTimeLocal(suggestion.start) : event ? dateTimeLocal(event.end) : dateTimeLocal(this.state!.roleplayNow), 'datetime-local')
    const exactTiming = el('div', 'lp-settings-section')
    exactTiming.style.minWidth = '0'
    exactTiming.style.width = '100%'
    exactTiming.append(start.label, end.label)
    const syncTimingPrecision = () => {
      exactTiming.style.display = whenKind.value === 'exact' ? 'grid' : 'none'
      whenText.input.placeholder = whenKind.value === 'approximate' ? 'Morning, late afternoon, around noon…'
        : whenKind.value === 'relative' ? 'After the press conference, before patrol…'
          : whenKind.value === 'unscheduled' ? 'No scheduled time' : 'Timeline label'
    }
    whenKind.addEventListener('change', syncTimingPrecision)
    syncTimingPrecision()
    const description = el('textarea', 'lp-textarea')
    description.placeholder = 'What happens?'
    description.value = suggestion?.description || event?.description || ''
    const manualConversation=this.state!.conversations.find(c=>c.id===this.manualEventConversationId)
    const manualNames=manualConversation?[this.state!.pocketPersona.displayName,...conversationActorIds(manualConversation).map(id=>resolvePocketActor(this.state!,id)?.name||'')].filter(Boolean):[]
    const selectedParticipantNames = new Set<string>(suggestion?.participantNames || event?.participantNames || manualNames)
    const participants = el('section', 'lp-card lp-settings-section')
    participants.appendChild(el('div', 'lp-eyebrow', 'Participants'))
    const picker = el('div', 'lp-contact-checklist lp-participant-picker')
    const candidateNames = [
      this.state!.pocketPersona.displayName,
      ...listPocketActors(this.state!).map((actor) => actor.name),
      ...(suggestion?.participantNames || []),
      ...(event?.participantNames || []),
    ].filter((name, index, all) => Boolean(name) && all.findIndex((other) => normalizeActorName(other) === normalizeActorName(name)) === index)

    for (const name of candidateNames) {
      const row = el('label', 'lp-contact-check')
      const input = el('input')
      input.type = 'checkbox'
      input.checked = [...selectedParticipantNames].some((entry) => normalizeActorName(entry) === normalizeActorName(name))
      input.addEventListener('change', () => {
        for (const existing of [...selectedParticipantNames]) {
          if (normalizeActorName(existing) === normalizeActorName(name)) selectedParticipantNames.delete(existing)
        }
        if (input.checked) selectedParticipantNames.add(name)
      })
      const known = normalizeActorName(name) === normalizeActorName(this.state!.pocketPersona.displayName)
        || listPocketActors(this.state!).some((actor) => normalizeActorName(actor.name) === normalizeActorName(name))
      row.append(input, el('span', 'lp-grow', name), el('span', 'lp-copy', known ? 'Known actor' : 'Name-only · profile not required'))
      picker.appendChild(row)
    }
    participants.appendChild(picker)

    const completed = el('input')
    completed.type = 'checkbox'
    completed.checked = event?.completed || false
    const completeRow = el('label', 'lp-card lp-row-between')
    completeRow.append(el('span', 'lp-title', 'Completed'), completed)
    content.append(title.label, lane.label, whenKindLabel, whenText.label, exactTiming, description, participants, completeRow)
    if (event?.source) {
      const source = button('Open source conversation', 'lp-button lp-button-quiet')
      source.addEventListener('click', () => this.openPocket({ app: 'messages', conversationId: event.source!.conversationId, messageId: event.source!.messageId }))
      content.appendChild(source)
    }
    const save = () => {
      const startDate = new Date(start.input.value)
      const endDate = new Date(end.input.value)
      this.send('lumiphone:action', { action: 'event', payload: {
        id: event?.id, title: inputValue(title.input), lane: inputValue(lane.input), description: description.value,
        start: whenKind.value === 'exact'
          ? (Number.isNaN(startDate.getTime()) ? this.state!.roleplayNow : startDate.toISOString())
          : event?.start || this.state!.roleplayNow,
        end: whenKind.value === 'exact'
          ? (Number.isNaN(endDate.getTime()) ? this.state!.roleplayNow : endDate.toISOString())
          : event?.end || event?.start || this.state!.roleplayNow,
        whenKind: whenKind.value, whenText: inputValue(whenText.input), completed: completed.checked,
        participants: [...selectedParticipantNames],
        sourceConversationId: schedulerSeed?.conversationId || event?.source?.conversationId || this.manualEventConversationId || undefined,
        sourceMessageId: schedulerSeed?.messageId || event?.source?.messageId,
        sourceSuggestionId: schedulerSeed?.suggestion.id || event?.source?.suggestionId,
      } })
      this.pendingEventSuggestion = null
      this.back()
    }
    if (event) {
      const remove = button('Delete event', 'lp-button lp-button-danger')
      remove.addEventListener('click', () => { this.send('lumiphone:delete', { kind: 'event', id: event.id }); this.back() })
      content.appendChild(remove)
    }
    return page
  }

  private renderTrackers(): HTMLDivElement {
    const draftKey = `${this.state!.chatId}:${this.state!.characterId}:${this.selectedTrackerId}`
    return renderTrackersView({
      state: this.state!, selectedId: this.selectedTrackerId, selectedView: this.selectedTrackerView,
      accent: this.preferences.colors.accent,
      draft: this.trackerDrafts.get(draftKey),
      updateDraft: draft => { this.trackerDrafts.set(draftKey, draft) },
      saving: Boolean(this.trackerSaveRequest),
      pending: Boolean(this.trackerMutationRequest) || this.jevWorking,
      save: payload => { if (this.trackerSaveRequest) return; this.trackerSaveDraftKey = draftKey; this.trackerSaveRequest = this.send('lumiphone:action', { action: 'tracker', payload }) },
      page: (title, subtitle, action) => this.page(title, subtitle, action),
      field: (label, value, type) => this.field(label, value, type),
      send: (type, payload) => {
        if (this.trackerMutationRequest || this.jevWorking) return
        if (type === 'lumiphone:jev_evaluate') { this.jevWorking = true; this.trackerJevRequest = this.send(type, payload) }
        else this.trackerMutationRequest = this.send(type, payload)
        this.render(false)
      },
      select: (id, view = 'detail', replace = false) => this.openPocket({ app: 'trackers', trackerId: id || undefined, view }, !replace),
      back: () => this.back(),
      onCleanup: (cleanup) => this.viewCleanups.push(cleanup),
    })
  }

  private renderNotifications(): HTMLDivElement {
    return renderNotificationsView({
      notifications: this.state!.notifications.filter((entry) => notificationBelongsToDevice(this.state!, this.currentDeviceOwnerActorId(), entry.deviceOwnerActorId)),
      page: (title, subtitle, action) => this.page(title, subtitle, action),
      navigate: (route) => this.openPocket(route),
      send: (type, payload) => { this.send(type, payload) },
    })
  }

  private showIconPacks(scope?:'persona'):void {
    const personaId=scope==='persona'?this.activePersona?.id:undefined
    if(scope==='persona' && !personaId)return
    const preferences=structuredClone(this.settingsDraft || this.preferences),override=personaId?preferences.personaAppearance[personaId]:undefined
    const initial=personaId?{...preferences,iconPack:override?.iconPack??preferences.iconPack,iconBackground:override?.iconBackground??preferences.iconBackground,iconForeground:override?.iconForeground??preferences.iconForeground}:preferences
    const modal=this.ctx.ui.showModal({title:'Icon packs',width:540,maxHeight:650})
    modal.root.classList.add('lp-media-viewer','pocket-freeform-confirm')
    if(personaId)modal.root.append(el('p','lp-copy',`Icon styling for ${this.activePersona!.name}. Device defaults stay unchanged.`))
    modal.root.append(iconPackPicker(initial,value=>{
      if(!personaId){this.updatePreferences(value);return}
      if(this.activePersona?.id!==personaId)return
      const next=structuredClone(this.settingsDraft || this.preferences)
      const current=next.personaAppearance[personaId] || {enabled:false,theme:next.theme,colors:structuredClone(next.colors),customCss:'',homeWallpaper:{...structuredClone(next.homeWallpaper),source:null},chatWallpaper:{...structuredClone(next.chatWallpaper),source:null}}
      next.personaAppearance[personaId]={...current,enabled:true,iconPack:value.iconPack,iconBackground:value.iconBackground,iconForeground:value.iconForeground}
      this.updatePreferences(next)
    }))
    if(personaId){const reset=button('Use device icon pack','lp-button');reset.onclick=()=>{
      if(this.activePersona?.id!==personaId)return
      const next=structuredClone(this.settingsDraft || this.preferences),current=next.personaAppearance[personaId]
      if(current){delete current.iconPack;delete current.iconBackground;delete current.iconForeground;this.updatePreferences(next)}modal.dismiss()
    };modal.root.append(reset)}
    modal.onDismiss?.(()=>{if(!this.destroyed && this.currentApp==='settings' && ['appearance','persona'].includes(this.selectedSettingsSection)){this.render(false);this.screen.querySelector<HTMLElement>('[data-icon-pack-launcher]')?.focus({preventScroll:true})}})
  }

  private showTimeskip(conversationId:string):void {
    const context=this.activeContext()
    this.screen.querySelector<HTMLElement>('.lp-conversation-menu > summary')?.focus({preventScroll:true})
    const modal=this.ctx.ui.showModal({title:'Timeskip',width:380,maxHeight:430})
    modal.root.classList.add('lp-media-viewer','pocket-freeform-confirm')
    const form=el('form','lp-settings-section')
    form.append(el('p','lp-copy','How much time has passed? This advances the Pocket clock shared by this session’s chats and adds a separator here.'))
    const amount=el('input','lp-input');amount.type='number';amount.min='1';amount.max='525600';amount.step='1';amount.value='1';amount.required=true
    const unit=el('select','lp-select');for(const [value,label] of [['1','Minutes'],['60','Hours'],['1440','Days']])unit.append(new Option(label,value));unit.value='60'
    const status=el('p','lp-copy');status.setAttribute('role','status')
    const apply=button('Apply timeskip','lp-button');apply.type='submit'
    form.append(fieldBlock('Elapsed time',amount),fieldBlock('Time unit',unit),status,apply)
    form.onsubmit=event=>{
      event.preventDefault()
      if(this.activeContext().chatId!==context.chatId || this.activeContext().characterId!==context.characterId){modal.dismiss();return}
      try {
        const minutes=timeskipMinutes(Number(amount.value)*Number(unit.value))
        apply.disabled=true;this.send('lumiphone:timeskip',{conversationId,minutes});modal.dismiss()
      } catch(error){status.textContent=error instanceof Error?error.message:'Choose a valid duration.'}
    }
    modal.root.append(form);amount.focus();amount.select()
  }

  private showAttachmentMenu(conversationId:string):void {
    if(this.attachmentMenuDispose){this.attachmentMenuDispose();this.attachmentMenuDispose=null;return}
    const anchor=this.screen.querySelector<HTMLButtonElement>('[aria-label="Attach to message"]');if(!anchor)return
    const installed=(app:string)=>pocketAppInstalled(normalizeLauncherLayout(this.state?.launcherLayouts?.[this.currentDeviceOwnerActorId()]),app)
    const items=[{label:'Photo',icon:'image',run:()=>this.showChatAttachment(conversationId)}]
    if(installed('stickers'))items.push({label:'Stickers',icon:'stickers',run:()=>{this.stickerTrayConversationId=this.stickerTrayConversationId===conversationId?'':conversationId;this.render(false);queueMicrotask(()=>this.screen.querySelector<HTMLButtonElement>('.st-chat-sticker:not(:disabled),.st-chat-tray button')?.focus({preventScroll:true}))}})
    if(installed('spotify'))items.push({label:'Share a song',icon:'music',run:()=>this.showSpotifyShare(conversationId)})
    if(installed('sharing'))items.push({label:'Share an excerpt',icon:'share',run:()=>{this.sharingDraft.target=conversationId;this.openPocket({app:'sharing'})}})
    items.push({label:'Schedule event',icon:'calendar',run:()=>{this.pendingEventSuggestion=null;this.manualEventConversationId=conversationId;this.openPocket({app:'calendar',eventId:'__new__'})}})
    if(this.state?.conversations.find(c=>c.id===conversationId)?.channel==='dating')items.push({label:'Describe a photo',icon:'camera',run:()=>this.showPersonaPhoto(conversationId)})
    const cleanup=attachmentMenu(anchor,items.map(item=>({...item,run:()=>{this.attachmentMenuDispose=null;item.run()}})),()=>{this.attachmentMenuDispose=null})
    this.attachmentMenuDispose=cleanup;this.viewCleanups.push(()=>{cleanup();if(this.attachmentMenuDispose===cleanup)this.attachmentMenuDispose=null})
  }

  private showChatAttachment(conversationId:string):void {
    const context=this.activeContext(), current=()=>!this.destroyed && this.activeContext().chatId===context.chatId && this.activeContext().characterId===context.characterId
    const modal=this.ctx.ui.showModal({title:'Send a photo',width:460,maxHeight:760});modal.root.classList.add('lp-media-viewer','lp-attachment-dialog')
    modal.root.addEventListener('keydown',event=>{if(event.key==='Escape'||event.key==='Tab')event.stopPropagation()})
    modal.onDismiss?.(()=>queueMicrotask(()=>{if(current()&&this.currentApp==='messages'&&this.selectedConversationId===conversationId)this.screen.querySelector<HTMLButtonElement>('[aria-label="Attach to message"]')?.focus({preventScroll:true})}))
    const content=el('div','lp-attachment'),photos=el('div','lp-attachment-panel')
    const art=(path:string)=>{const node=el('span');node.setAttribute('aria-hidden','true');node.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';return node}
    const caption=el('textarea','lp-input'),prompt=el('textarea','lp-input');caption.rows=2;prompt.rows=2
    caption.value=this.messageDrafts.get(conversationId)||'';caption.maxLength=8000;caption.placeholder='Add a message with your photo';prompt.maxLength=4000;prompt.placeholder='What should the photo show?'
    const sources=el('div','lp-attachment-sources'),gallery=button('','lp-attachment-action'),upload=button('','lp-attachment-action')
    gallery.append(art('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/>'),el('span','','Gallery'))
    upload.append(art('<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>'),el('span','','Upload photo'));sources.append(gallery,upload)
    const preview=el('div','lp-attachment-preview'),image=el('img'),placeholder=el('div','lp-attachment-placeholder')
    image.alt='Generation preview';image.hidden=true;placeholder.append(art('<rect x="3" y="5" width="18" height="15" rx="3"/><path d="m8 5 1-2h6l1 2"/><circle cx="12" cy="12" r="4"/>'),el('span','','Your photo preview will appear here'));preview.append(placeholder,image)
    const meter=el('progress','lp-attachment-progress');meter.setAttribute('aria-label','Photo generation progress');meter.hidden=true
    const status=el('p','lp-attachment-status');status.setAttribute('role','status')
    const footer=el('div','lp-attachment-footer'),generate=button('Generate preview','lp-attachment-action'),confirm=button('Send photo','lp-attachment-action'),stop=button('Stop generation','lp-attachment-action')
    confirm.dataset.primary='true';confirm.hidden=stop.hidden=true;footer.append(generate,stop,confirm)
    let activeRequest='',readyImage='',generated=false,sending=false
    const feedback=(text:string)=>{if(status.textContent!==text)status.textContent=text}
    const busy=(value:boolean)=>{generate.disabled=gallery.disabled=upload.disabled=value;prompt.disabled=value;confirm.disabled=value}
    const showPreview=(url:string,final=false)=>{image.src=url;image.alt=final?'Photo ready to send':'Generation preview';image.hidden=false;placeholder.hidden=true}
    const prepare=(payload:Record<string,unknown>,isGeneration:boolean)=>{
      if(!current()){modal.dismiss();return}
      const id=requestId('chat_photo');activeRequest=id;readyImage='';generated=isGeneration;confirm.hidden=true;stop.hidden=true;meter.hidden=!isGeneration;meter.removeAttribute('value');busy(true);feedback(isGeneration?'Preparing your photo…':'Uploading your photo…')
      image.hidden=true;image.removeAttribute('src');placeholder.hidden=false
      this.chatPhotoRequests.set(id,response=>{
        if(response.type==='lumiphone:camera_progress'){
          stop.hidden=false
          if(response.imageDataUrl)showPreview(response.imageDataUrl)
          if(Number(response.totalSteps)>0){meter.max=Number(response.totalSteps);meter.value=Number(response.step)||0;feedback(`Making your photo · ${Number(response.step)||0} / ${Number(response.totalSteps)} steps`)}else feedback(response.message||'Making your photo…')
          return
        }
        activeRequest='';stop.hidden=true;meter.hidden=true;busy(false)
        if(response.type==='lumiphone:chat_photo_ready' && response.imageId){readyImage=response.imageId;showPreview(response.imageUrl,true);confirm.hidden=false;generate.textContent=generated?'Retry photo':'Generate preview';generate.hidden=false;feedback('Ready to send. You can review the photo and edit its caption.');confirm.focus()}
        else {generate.hidden=false;generate.textContent='Try again';image.hidden=true;placeholder.hidden=false;feedback(response.error||'Generation stopped. Nothing was sent.')}
      })
      this.send('lumiphone:prepare_chat_photo',{...context,requestId:id,conversationId,...payload})
    }
    stop.onclick=()=>{if(activeRequest)this.send('lumiphone:camera_cancel',{...context,requestId:activeRequest})}
    gallery.onclick=()=>{if(!current())return;this.chatPhotoSelection={conversationId,context,caption:caption.value};modal.dismiss();this.openPocket({app:'gallery'})}
    generate.onclick=()=>{if(!prompt.value.trim()){feedback('Describe a photo first.');prompt.focus();return}prepare({scene:prompt.value.trim()},true)}
    confirm.onclick=()=>{
      if(!readyImage || !current() || activeRequest)return
      const id=requestId('chat_photo');activeRequest=id;sending=true;busy(true);feedback('Sending your photo…')
      const sentCaption=caption.value
      this.chatPhotoRequests.set(id,response=>{activeRequest='';sending=false;busy(false);if(response.type==='lumiphone:chat_photo_sent'){const visible=modal.root.isConnected;modal.dismiss();if(current()){if(this.messageDrafts.get(conversationId)===sentCaption)this.messageDrafts.delete(conversationId);if(visible)this.openPocket({app:'messages',conversationId})}}else feedback(response.error||'Could not send the photo. Please try again.')})
      this.send('lumiphone:send_chat_photo',{...context,requestId:id,conversationId,caption:sentCaption,imageId:readyImage})
    }
    upload.onclick=()=>{void(async()=>{
      upload.disabled=true
      try{
        const files=await this.ctx.uploads.pickFile({accept:['image/png','image/jpeg','image/webp','image/gif'],multiple:false,maxSizeBytes:8*1024*1024}),file=files[0]
        if(!file || !current() || !modal.root.isConnected)return
        if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.mimeType)||file.bytes.length>8*1024*1024)throw new Error('Choose a PNG, JPEG, WebP, or GIF up to 8 MB.')
        const dataUrl=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(new Error('Could not read this photo.'));reader.readAsDataURL(new Blob([file.bytes.slice().buffer],{type:file.mimeType}))})
        if(current() && modal.root.isConnected)prepare({dataUrl,filename:file.name},false)
      }catch(error){feedback(error instanceof Error?error.message:'Could not upload this photo.')}finally{if(!activeRequest)upload.disabled=false}
    })()}
    photos.append(sources,fieldBlock('Photo description',prompt),preview,meter,fieldBlock('Photo caption',caption),status,footer);content.append(photos);modal.root.append(content);photos.hidden=false;generate.focus()
    modal.onDismiss?.(()=>{if(activeRequest && !sending){this.chatPhotoRequests.delete(activeRequest);this.send('lumiphone:camera_cancel',{...context,requestId:activeRequest});activeRequest=''}})
  }

  private showChatTheme(conversationId:string):void {
    const conversation=this.state?.conversations.find(c=>c.id===conversationId)
    if(!conversation)return
    const context=this.activeContext()
    this.screen.querySelector<HTMLElement>('.lp-conversation-menu > summary')?.focus({preventScroll:true})
    const modal=this.ctx.ui.showModal({title:'Chat theme',width:460,maxHeight:650})
    modal.root.classList.add('lp-media-viewer','pocket-freeform-confirm')
    const content=el('div','lp-settings-section lp-chat-theme-controls')
    content.append(el('p','lp-copy','Wallpaper changes apply only to this conversation. Bubble sizing can apply here or to all chats.'))
    for(const [mode,label] of [['gallery','Choose chat wallpaper'],['upload','Upload chat wallpaper'],['url','Use wallpaper URL']] as const){const action=button(label,'lp-button');action.onclick=()=>{modal.dismiss();if(this.activeContext().chatId===context.chatId && this.activeContext().characterId===context.characterId)void this.chooseImage('conversation-chat',mode)};content.append(action)}
    const scope=el('select','lp-select');scope.append(new Option('This conversation','conversation'),new Option('All chats · default','all'));content.append(fieldBlock('Apply bubble sizing to',scope))
    const radius=el('input'),padding=el('input')
    radius.type=padding.type='range';radius.min='0';radius.max='32';padding.min='4';padding.max='20';radius.value=String(conversation.appearance?.radius ?? this.preferences.bubbleRadius);padding.value=String(conversation.appearance?.padding ?? this.preferences.bubblePadding)
    content.append(fieldBlock('Bubble corner radius',radius),fieldBlock('Bubble vertical padding',padding))
    const save=button('Save chat theme','lp-button');save.onclick=()=>{
      if(this.activeContext().chatId!==context.chatId || this.activeContext().characterId!==context.characterId){modal.dismiss();return}
      if(scope.value==='all'){const prefs=structuredClone(this.preferences);prefs.bubbleRadius=Number(radius.value);prefs.bubblePadding=Number(padding.value);this.updatePreferences(prefs)}
      else this.send('lumiphone:save_chat_appearance',{conversationId,appearance:{...conversation.appearance,radius:Number(radius.value),padding:Number(padding.value)}})
      modal.dismiss()
    }
    const reset=button('Use shared chat theme','lp-button');reset.onclick=()=>{if(this.activeContext().chatId!==context.chatId || this.activeContext().characterId!==context.characterId){modal.dismiss();return};this.send('lumiphone:save_chat_appearance',{conversationId,appearance:null});modal.dismiss()}
    content.append(save,reset);modal.root.append(content)
  }

  private loadPromptReview(): void {
    if (this.promptReviewRequest) return
    this.promptReviewError = ''; this.promptReview = null
    this.promptReviewRequest = this.send('lumiphone:review_prompt')
    if (this.currentApp === 'settings') this.render(false)
  }

  private renderSettings(): HTMLDivElement {
    this.settingsDraft ||= structuredClone(this.preferences)
    return renderSettingsView({
      freeformSession: this.freeformSession,
      chooseIconPack:scope=>this.showIconPacks(scope),
      appearanceBases:this.freeformDirectory?.personas,
      loreLogs:this.loreLogs,
      imageDiagnostics: this.imageDiagnostics,
      loadImageDiagnostics: () => { this.imageDiagnosticsRequest = this.send('lumiphone:get_image_diagnostics') },
      clearImageDiagnostics: () => { this.imageDiagnosticsRequest = this.send('lumiphone:clear_image_diagnostics') },
      loadLoreLogs:()=>{this.loreLogRequest=this.send('lumiphone:get_lore_log')},
      renameFreeform: name => { this.send('lumiphone:freeform_rename', { name }) },
      chooseFreeform: () => { this.close(); this.navigatePortal('freeform'); this.drawer.activate() },
      copyFreeformToChat: () => this.confirmFreeformCopy(),
      identityProfiles: this.identityProfiles,
      draft: this.settingsDraft,
      jevKeyConfigured: this.jevKeyConfigured,
      state: this.state!,
      section: this.selectedSettingsSection,
      activePersona: this.activePersona,
      capabilities: this.caps,
      imageConnections: this.imageConnections,
      swarmProfile: this.swarmProfile,
      generation: this.generation,
      resolvedWallpapers: this.resolvedWallpapers,
      promptDraft: this.promptDrafts.get(`${this.state!.chatId}:${this.state!.characterId}`),
      promptPending: Boolean(this.promptSaveRequest),
      promptReview: this.promptReview,
      promptReviewPending: Boolean(this.promptReviewRequest),
      promptReviewError: this.promptReviewError,
      updatePromptDraft: draft => this.promptDrafts.set(`${this.state!.chatId}:${this.state!.characterId}`, draft),
      savePromptDraft: draft => {
        if (this.promptSaveRequest) return
        this.promptSaveRequest = this.send('lumiphone:save_prompt_settings', { settings: draft })
        this.render(false)
      },
      loadPromptReview: () => this.loadPromptReview(),
      openTrackerSettings: () => this.openPocket({ app: 'trackers', trackerId: '__settings', view: 'config' }),
      contextPreview: this.contextPreview,
      personaPreview: this.personaPreview,
      operations: this.operations,
      page: (title, subtitle, action) => this.page(title, subtitle, action),
      update: (preferences, options) => this.updatePreferences(preferences, options),
      navigate: (section) => {if(section==='lore-log'){this.loreLogs=null;this.loreLogRequest=this.send('lumiphone:get_lore_log')}; this.openPocket({ app: 'settings', section })},
      send: (type, payload) => { if (type === 'lumiphone:open_native_image_settings') this.close(); return this.send(type, payload) },
      requestPermissions: () => { void this.requestPermissions() },
      showError: (message) => this.showError(message),
      rerender: () => this.render(false),
      onCleanup: cleanup => this.viewCleanups.push(cleanup),
      resumeSetup: () => this.showFirstChatSetup(true),
      chooseImage: (target, mode) => { void this.chooseImage(target, mode) },
      mountModelCombobox: (target, options) => {
        let stopped = false
        let observer: MutationObserver | undefined
        let handle: ReturnType<typeof this.ctx.components.mountModelCombobox> | undefined
        const stop = () => { stopped = true; observer?.disconnect(); handle?.destroy(); handle = undefined }
        this.viewCleanups.push(stop)
        const mount = () => {
          if (stopped || handle || !target.isConnected) return
          observer?.disconnect()
          handle = this.ctx.components.mountModelCombobox(target, {
            value: options.value,
            connection: options.connection,
            appearance: 'standard',
            placeholder: 'Use connection model',
            disabled: options.disabled,
            onChange: options.onChange,
          })
        }
        queueMicrotask(() => {
          if (stopped) return
          if (target.isConnected) mount()
          else { observer = new MutationObserver(mount); observer.observe(document.body, { childList: true, subtree: true }) }
        })
        return stop
      },
    })
  }

  private showFirstChatSetup(manual = false): void {
    if (this.setupModalOpen || !this.state || this.state.setup.initialized || (!manual && this.state.setup.dismissed)) return
    // Setup is opened only by an explicit user action, never by greeting arrival.
    const active = this.ctx.getActiveChat()
    if (active.chatId !== this.state.chatId) return
    this.setupModalOpen = true
    this.setupPersonaEditing = false
    const modal = this.ctx.ui.showModal({ title: 'Set up Pocket', width: 620, maxHeight: 760 })
    const body = el('div', 'lp-settings-section lp-setup')
    this.setupModalBody = body
    this.setupModalDismiss = () => modal.dismiss()
    modal.root.appendChild(body)
    this.renderFirstChatSetupBody()
    modal.onDismiss(() => {
      for (const cleanup of this.setupControlCleanups.splice(0)) cleanup()
      this.setupModalOpen = false
      this.setupPersonaEditing = false
      this.setupModalBody = null
      this.setupConnectionSettings = null
      this.setupModalDismiss = null
    })
  }

  private renderFirstChatSetupBody(): void {
    const body = this.setupModalBody
    const state = this.state
    if (!body || !state) return
    for (const cleanup of this.setupControlCleanups.splice(0)) cleanup()
    body.replaceChildren()

    const hero = el('header', 'lp-setup-hero')
    const diagram = el('div', 'lp-setup-diagram'); diagram.innerHTML = PHONE_ICON; diagram.setAttribute('aria-hidden', 'true')
    const intro = el('div', 'lp-setup-intro')
    intro.append(el('div', 'lp-setup-code', 'POCKET / INITIALIZE'), el('h1', 'lp-setup-title', 'A phone for your story.'), el('p', 'lp-copy', 'Follow these four steps: choose who writes your messages, connect an AI model, choose the phone owner, and optionally import your current scene. Opening setup does not send a model request.'))
    hero.append(intro, diagram); body.appendChild(hero)
    const stage = (section: HTMLElement, number: string, title: string, status: string, ready = false) => {
      section.classList.add('lp-setup-stage'); section.dataset.setupStage = number
      const heading = el('div', 'lp-setup-stage-heading')
      const index = el('span', 'lp-setup-index', number); index.setAttribute('aria-hidden', 'true')
      const badge = el('span', 'lp-setup-status', status); badge.dataset.ready = String(ready)
      heading.append(index, el('h2', 'lp-setup-stage-title', title), badge); section.prepend(heading)
    }
    const authorship = el('section', 'lp-card lp-settings-section')
    stage(authorship, '01', 'Who writes your phone messages?', 'This chat')
    const mode = el('input'); mode.type = 'hidden'; mode.value = state.setup.authorship || 'roleplay'
    const modes = el('div', 'lp-setup-modes'); modes.setAttribute('role', 'radiogroup'); modes.setAttribute('aria-label', 'Who writes your phone messages')
    for (const [value, title, copy] of [['roleplay', 'I write my messages', 'Recommended for normal roleplay: you write your character. Pocket writes the replies from other people.'], ['impersonation', 'AI writes both sides', 'The model may also write your character’s phone messages. You can still send messages yourself.']] as const) {
      const choice = el('label', 'lp-setup-mode'); const radio = el('input'); radio.type = 'radio'; radio.name = 'pocket-authorship-' + this.surfaceId; radio.value = value; radio.checked = mode.value === value
      const wording = el('span', 'lp-setup-mode-copy'); wording.append(el('strong', '', title), el('span', '', copy))
      radio.addEventListener('change', () => { if (!radio.checked) return; mode.value = value; this.send('lumiphone:set_authorship', { authorship: value }) })
      choice.append(radio, wording); modes.append(choice)
    }
    authorship.append(modes, el('p', 'lp-copy', 'You can always send messages manually inside Pocket.'))

    const effective = this.generation?.effective
    const latestTest = [...(this.generation?.history || this.preferences.generationHistory || [])]
      .reverse()
      .find((entry) => entry.task === 'connection-test')
    const llmReady = Boolean(this.caps?.generation && effective?.configured)
    const llm = el('section', 'lp-card lp-settings-section')
    llm.append(
      el('strong', '', effective?.name || 'No model connection yet'),
      el('p', 'lp-copy', effective
        ? `${effective.provider} · ${effective.model || 'model not set'}`
        : 'Choose a working connection in your chat host, or enter a separate API below.'),
    )
    if (latestTest) {
      llm.appendChild(el('p', 'lp-copy',
        latestTest.status === 'started' ? '● Testing…'
          : latestTest.status === 'completed' ? `✓ Test passed · ${latestTest.latencyMs ?? 0} ms`
            : `Test failed · ${latestTest.error || 'Unknown provider error'}`))
    }
    stage(llm, '02', 'Connect an AI model', llmReady ? 'Connected' : 'Needs connection', llmReady)
    llm.appendChild(el('p', 'lp-copy', 'By default, Pocket uses your SillyTavern chat connection. To use another provider, fill in the API URL, key and model below. This does not change your character-chat connection.'))
    const llmActions = el('div', 'lp-row')
    const test = button('Test current connection', 'lp-button lp-button-quiet')
    test.disabled = !this.caps?.generation || latestTest?.status === 'started'
    test.addEventListener('click', () => {
      test.disabled = true
      test.textContent = 'Testing…'
      this.send('lumiphone:test_generation', {
        generationMode: this.preferences.generationMode,
        sidecarConnectionId: this.preferences.sidecarConnectionId,
        sidecarModelOverride: this.preferences.sidecarModelOverride,
      })
    })
    const configureLlm = button('More generation settings', 'lp-button lp-button-quiet')
    configureLlm.addEventListener('click', () => {
      this.setupModalDismiss?.()
      this.openPocket({ app: 'settings', section: 'generation' })
    })
    llmActions.append(test, configureLlm)
    llm.appendChild(llmActions)
    const afterAttachment = (target: HTMLElement, mount: () => { destroy(): void }) => {
      let stopped = false; let observer: MutationObserver | undefined; let handle: { destroy(): void } | undefined
      this.setupControlCleanups.push(() => { stopped = true; observer?.disconnect(); handle?.destroy() })
      const attach = () => { if (stopped || handle || !target.isConnected) return; observer?.disconnect(); handle = mount() }
      queueMicrotask(() => { if (stopped) return; if (target.isConnected) attach(); else { observer = new MutationObserver(attach); observer.observe(document.body, { childList: true, subtree: true }) } })
    }
    const nativeUi = (this.ctx as any).sillytavern
    if (typeof nativeUi?.renderIndependentApiSettings === 'function') {
      // Keep this form alive while connection diagnostics rerender the setup steps.
      this.setupConnectionSettings ||= nativeUi.renderIndependentApiSettings({
        onSaved: () => this.updatePreferences({ ...this.preferences, generationMode: 'roleplay', sidecarConnectionId: '', sidecarModelOverride: '' }),
        onError: (error: Error) => this.showError(error.message),
      })
      llm.append(this.setupConnectionSettings!)
    } else {
    const sourceControls = el('div', 'lp-setup-generation')
    const source = el('select', 'lp-select'); source.setAttribute('aria-label', 'Pocket generation source')
    for (const [value, label] of [['roleplay', 'Follow roleplay connection'], ['sidecar', 'Choose a Pocket connection']]) {
      const option = el('option', '', label); option.value = value; option.selected = this.preferences.generationMode === value; source.append(option)
    }
    source.addEventListener('change', () => {
      this.updatePreferences({ ...this.preferences, generationMode: source.value === 'sidecar' ? 'sidecar' : 'roleplay' })
      this.renderFirstChatSetupBody()
    })
    sourceControls.append(source)
    if (this.preferences.generationMode === 'sidecar') {
      const connectionMount = el('div', 'lp-model-combobox')
      const connectionOptions = (this.generation?.connections || []).map(entry => ({ value: entry.id, label: entry.name, sublabel: `${entry.provider} · ${entry.model || 'Choose model'}` }))
      const changeConnection = (value: string) => {
        this.updatePreferences({ ...this.preferences, sidecarConnectionId: value, sidecarModelOverride: '' })
        this.renderFirstChatSetupBody()
      }
      if (this.ctx.components.mountSelect) {
        afterAttachment(connectionMount, () => this.ctx.components.mountSelect(connectionMount, { value: this.preferences.sidecarConnectionId, options: connectionOptions, ariaLabel: 'Pocket connection', placeholder: 'Choose connection', portal: false, className: 'lp-setup-connection-select', maxHeight: 220, onChange: changeConnection }))
      } else {
        const connection = el('select', 'lp-select'); connection.setAttribute('aria-label', 'Pocket connection')
        connection.append(new Option('Choose connection', ''))
        for (const entry of connectionOptions) connection.append(new Option(entry.label, entry.value, false, entry.value === this.preferences.sidecarConnectionId))
        connection.addEventListener('change', () => changeConnection(connection.value)); connectionMount.append(connection)
      }
      const modelMount = el('div', 'lp-model-combobox')
      afterAttachment(modelMount, () => this.ctx.components.mountModelCombobox(modelMount, { value: this.preferences.sidecarModelOverride, connection: { kind: 'llm', id: this.preferences.sidecarConnectionId || undefined }, disabled: !this.preferences.sidecarConnectionId, appearance: 'standard', placeholder: 'Use connection model', onChange: value => this.updatePreferences({ ...this.preferences, sidecarModelOverride: value }) }))
      const connectionLabel = el('div', 'lp-setup-field', 'Connection'); connectionLabel.append(connectionMount)
      const modelLabel = el('div', 'lp-setup-field', 'Model'); modelLabel.append(modelMount)
      sourceControls.append(connectionLabel, modelLabel)
    }
    llm.append(sourceControls)
    }

    const personaReady = Boolean(state.setup.personaConfigured)
    const persona = el('section', 'lp-card lp-settings-section')
    persona.append(
      el('strong', '', personaReady ? state.pocketPersona.displayName : (this.activePersona?.name || 'Choose the phone owner')),
      el('p', 'lp-copy', personaReady
        ? 'This is the person you play: the owner of this phone and the recipient of its private messages.'
        : 'Choose the person you play, not the character you are chatting with. Use your current persona or customize the owner below. This does not edit your SillyTavern persona or character card.'),
    )
    stage(persona, '03', 'Choose the phone owner', personaReady ? 'Linked' : 'Choose owner', personaReady)
    const personaActions = el('div', 'lp-row')
    if (this.activePersona) {
      const follow = button(`Use ${this.activePersona.name} as owner`, 'lp-button')
      follow.addEventListener('click', () => {
        follow.disabled = true
        follow.textContent = 'Saving…'
        this.send('lumiphone:save_pocket_persona', { followLumiverse: true, persona: state.pocketPersona })
      })
      personaActions.appendChild(follow)
    }
    const customize = button('Customize phone owner', 'lp-button lp-button-quiet')
    customize.addEventListener('click', () => {
      this.setupPersonaEditing = true
      this.personaPreview = null
      this.renderFirstChatPersonaEditor()
    })
    personaActions.appendChild(customize)
    persona.appendChild(personaActions)

    const worldStatus = state.setup.worldStatus || 'unconfigured'
    const goal = state.events.find((event) => event.lane === 'Current goal' && !event.completed)
    const world = el('section', 'lp-card lp-settings-section')
    world.append(
      el('strong', '', worldStatus === 'seeded' ? 'Imported from this chat' : worldStatus === 'skipped' ? 'Skipped' : 'No scene imported yet'),
      el('p', 'lp-copy',
        worldStatus === 'seeded'
          ? goal ? `Timeline goal: ${goal.title}` : 'Scene weather and Timeline are ready; no current goal was found in the chat.'
          : worldStatus === 'skipped'
            ? 'Skipped for now. You can import scene details later.'
            : 'This step is optional. Import the current roleplay scene to set fictional scene details, weather and Timeline events. This asks the model to read the chat; it does not copy the chat into phone messages.'),
    )
    stage(world, '04', 'Import your current scene', worldStatus === 'seeded' ? 'Imported' : 'Optional', worldStatus === 'seeded')
    const worldActions = el('div', 'lp-row')
    const worldOperation = [...this.operations.values()].find((entry) => entry.task === 'world-seed' && entry.phase !== 'complete' && entry.phase !== 'error')
    const seed = button(worldOperation ? 'Importing…' : worldStatus === 'seeded' ? 'Import scene again' : 'Import current scene', 'lp-button')
    seed.disabled = !this.caps?.generation || Boolean(worldOperation)
    seed.addEventListener('click', () => {
      seed.disabled = true
      seed.textContent = 'Importing…'
      const operationRequestId = this.send('lumiphone:setup_world_seed', { timezoneOffsetMinutes: new Date().getTimezoneOffset() })
      const progress = el('div', 'lp-operation-progress')
      progress.dataset.operationRequest = operationRequestId
      progress.dataset.phase = 'generating'
      progress.setAttribute('role', 'status')
      const label = el('strong', '', 'Reading the chat and importing scene details…'); label.dataset.operationMessage = 'true'
      progress.append(el('span', 'lp-indeterminate'), label)
      world.appendChild(progress)
    })
    const skip = button('Skip scene import', 'lp-button lp-button-quiet')
    skip.addEventListener('click', () => this.send('lumiphone:setup_world_skip'))
    worldActions.append(seed, skip)
    world.appendChild(worldActions)
    if (worldOperation) {
      const progress = el('div', 'lp-operation-progress')
      progress.dataset.operationRequest = worldOperation.requestId
      progress.dataset.phase = worldOperation.phase
      progress.setAttribute('role', 'status')
      const label = el('strong', '', worldOperation.message); label.dataset.operationMessage = 'true'
      progress.append(el('span', 'lp-indeterminate'), label)
      world.appendChild(progress)
    }

    const start = button('Start Pocket', 'lp-button')
    start.disabled = !llmReady || !personaReady
    start.title = !llmReady ? 'Connect an AI model in step 2 first.' : !personaReady ? 'Choose the phone owner in step 3 first.' : ''
    start.addEventListener('click', () => {
      start.disabled = true
      start.textContent = 'Starting…'
      this.send('lumiphone:finish_setup', { authorship: mode.value })
    })

    const later = button('Not now', 'lp-button lp-button-quiet')
    later.addEventListener('click', () => {
      this.send('lumiphone:dismiss_setup')
      this.setupModalDismiss?.()
    })

    const footer = el('footer', 'lp-setup-footer')
    const readiness = el('p', 'lp-copy', !llmReady ? 'Complete step 2: connect an AI model. Scene import is optional.' : !personaReady ? 'Complete step 3: choose the phone owner. Scene import is optional.' : 'Your phone is ready. Scene import is optional; you can start now.'); readiness.setAttribute('role', 'status')
    start.classList.add('lp-setup-start'); footer.append(readiness, later, start)
    body.append(authorship, llm, persona, world, footer)
  }

  private renderFirstChatPersonaEditor(): void {
    const body = this.setupModalBody
    const state = this.state
    if (!body || !state) return
    body.replaceChildren()

    for (const cleanup of this.setupControlCleanups.splice(0)) cleanup()
    const profile = this.personaPreview || state.pocketPersona
    const phoneProfile = profile.phoneProfile || { personality: '', appearance: '', textingStyle: '' }

    const back = button('← Back to setup', 'lp-button lp-button-quiet')
    back.addEventListener('click', () => {
      this.setupPersonaEditing = false
      this.personaPreview = null
      this.renderFirstChatSetupBody()
    })

    body.append(
      back,
      el('div', 'lp-setup-code', 'POCKET / IDENTITY'),
      el('h1', 'lp-setup-title', 'Customize the phone owner'),
      el('p', 'lp-copy', 'Choose a name, pronouns and a short texting profile for the person you play. These details only belong to Pocket; they do not edit your SillyTavern persona or character card.'),
    )

    const source = el('select', 'lp-select')
    for (const [value, label] of [['lumiverse', (this.ctx as any).sillytavern ? 'Follow SillyTavern persona' : 'Follow Lumiverse persona'], ['manual', 'Use a custom Pocket profile']] as const) {
      const option = el('option', '', label)
      option.value = value
      option.selected = profile.source === value || (profile.source === 'generated' && value === 'manual')
      source.appendChild(option)
    }

    const name = el('input', 'lp-input')
    name.placeholder = 'Display name'
    name.value = profile.displayName

    const pronouns = el('input', 'lp-input')
    pronouns.placeholder = 'Pronouns'
    pronouns.value = profile.pronouns

    const role = el('input', 'lp-input')
    role.placeholder = 'Role'
    role.value = profile.role

    const personality = el('textarea', 'lp-textarea')
    personality.placeholder = 'Personality — stable traits that shape conversation'
    personality.value = phoneProfile.personality

    const appearance = el('textarea', 'lp-textarea')
    appearance.placeholder = 'Minimal appearance — only a few recognizable details'
    appearance.value = phoneProfile.appearance

    const textingStyle = el('textarea', 'lp-textarea')
    textingStyle.placeholder = 'Texting quirks — lowercase, punctuation, slang/register, emoji/kaomoji habits, fragmentation…'
    textingStyle.value = phoneProfile.textingStyle

    const coreFields = [name, pronouns, role]
    const syncSource = () => {
      const followsLumiverse = source.value === 'lumiverse'
      for (const field of coreFields) field.disabled = followsLumiverse
    }
    source.addEventListener('change', syncSource)
    syncSource()

    const fields = el('section', 'lp-card lp-settings-section lp-setup-profile')
    const labelled = (title: string, control: HTMLElement) => { const label = el('label', 'lp-setup-field', title); label.append(control); return label }
    fields.append(
      labelled('Profile source', source), labelled('Display name', name), labelled('Pronouns', pronouns), labelled('Role', role),
      labelled('Personality', personality), labelled('Appearance', appearance), labelled('Texting style', textingStyle),
    )

    const actions = el('div', 'lp-row')
    const personaOperation = [...this.operations.values()].find((entry) => entry.task === 'persona-profile' && entry.phase !== 'complete' && entry.phase !== 'error')
    const stopButton = (requestId: string) => {
      const stop = button('Stop enrichment', 'lp-button lp-enrichment-stop')
      stop.dataset.operationStop = requestId
      stop.addEventListener('click', () => {
        this.send('lumiphone:cancel_persona_generation', { operationRequestId: requestId })
        this.recordOperationProgress({ task: 'persona-profile', requestId, phase: 'error', message: 'Enrichment stopped. You can retry whenever you’re ready.' })
      })
      return stop
    }
    const enrich = button(personaOperation ? 'Enriching…' : 'Enrich with LLM', 'lp-button lp-button-quiet')
    enrich.disabled = !this.caps?.generation || Boolean(personaOperation)
    enrich.addEventListener('click', () => {
      enrich.disabled = true
      enrich.textContent = 'Enriching…'
      for (const old of body.querySelectorAll('.lp-operation-progress')) old.remove()
      const operationRequestId = this.send('lumiphone:generate_pocket_persona')
      this.operations.set(operationRequestId, { task: 'persona-profile', requestId: operationRequestId, phase: 'generating', message: 'Enriching phone profile…' })
      enrich.dataset.operationAction = operationRequestId
      actions.append(stopButton(operationRequestId))
      const progress = el('div', 'lp-operation-progress')
      progress.dataset.operationRequest = operationRequestId
      progress.dataset.phase = 'generating'
      progress.setAttribute('role', 'status')
      const label = el('strong', '', 'Enriching phone profile…'); label.dataset.operationMessage = 'true'
      progress.append(el('span', 'lp-indeterminate'), label)
      body.appendChild(progress)
    })

    const save = button('Save phone profile', 'lp-button')
    save.addEventListener('click', () => {
      save.disabled = true
      save.textContent = 'Saving…'
      this.send('lumiphone:save_pocket_persona', {
        followLumiverse: source.value === 'lumiverse',
        persona: {
          ...state.pocketPersona,
          ...profile,
          source: source.value,
          displayName: name.value.trim(),
          pronouns: pronouns.value.trim(),
          role: role.value.trim(),
          phoneProfile: {
            personality: personality.value.trim(),
            appearance: appearance.value.trim(),
            textingStyle: textingStyle.value.trim(),
          },
        },
      })
    })

    actions.append(enrich, save)
    body.append(fields, actions, identityProfileControls(this.identityProfiles, 'persona', undefined, (type, payload) => this.send(type, payload), () => ({ name: name.value, pronouns: pronouns.value, role: role.value, identityBrief: profile.identityBrief, phoneProfile: { personality: personality.value, appearance: appearance.value, textingStyle: textingStyle.value } })))
    if (personaOperation) {
      enrich.dataset.operationAction = personaOperation.requestId
      actions.append(stopButton(personaOperation.requestId))
      const progress = el('div', 'lp-operation-progress')
      progress.dataset.operationRequest = personaOperation.requestId
      progress.dataset.phase = personaOperation.phase
      progress.setAttribute('role', 'status')
      const label = el('strong', '', personaOperation.message); label.dataset.operationMessage = 'true'
      progress.append(el('span', 'lp-indeterminate'), label)
      body.appendChild(progress)
    }

    if (this.personaPreview) {
      body.insertBefore(
        el('p', 'lp-copy', '✓ LLM enrichment loaded into the fields above. Review it, then save.'),
        actions,
      )
    }
  }

  private field(labelText: string, value = '', type = 'text'): { label: HTMLLabelElement; input: HTMLInputElement } {
    const label = el('label', 'lp-label', labelText)
    const input = el('input', 'lp-input')
    input.type = type
    input.value = value
    label.appendChild(input)
    return { label, input }
  }

  private empty(iconName: string, title: string, copy: string): HTMLDivElement {
    const node = el('div', 'lp-empty')
    const inner = el('div')
    let art:HTMLElement=icon(iconName)
    if(iconName==='messages'){art=el('span','lp-app-icon-box lp-icon-messages lp-empty-app-icon');art.setAttribute('aria-hidden','true');art.append(launcherIcon('messages'))}
    inner.append(art, el('h3', 'lp-title', title), el('p', 'lp-copy', copy))
    node.appendChild(inner)
    return node
  }

  private showError(message: string): void {
    this.showFeedback(message, true)
  }

  private showFeedback(message: string, error = false): void {
    window.clearTimeout(this.alertTimer)
    this.alert.textContent = message
    this.alert.dataset.severity = error ? 'error' : 'success'
    this.alert.hidden = false
    this.alertTimer = window.setTimeout(() => { this.alert.hidden = true }, 5_500)
  }
}

export function setupPhone(ctx: SpindleFrontendContext): Cleanup {
  const controller = new PocketController(ctx)
  ctx.ready()
  return () => controller.destroy()
}
