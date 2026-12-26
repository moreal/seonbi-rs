import { Button } from "~/components/ui/button";
import { NativeSelect, NativeSelectOption } from "~/components/ui/native-select";
import { OptionCheckbox, OptionRadios, OptionRow, type RadioOption } from "./OptionControls";
import { CustomDictionaryModal } from "./CustomDictionaryModal";
import type {
  AppState,
  Dispatch,
  CustomOptions,
  QuoteOption,
  CiteOption,
  StopOption,
  HanjaRenderingOption,
  ContentType,
  Preset,
} from "../types";

const PRESETS: RadioOption<Preset>[] = [
  { value: "ko-kr", label: "South Korean" },
  { value: "ko-kp", label: "North Korean" },
  { value: "custom", label: "Custom" },
];

const QUOTES: RadioOption<QuoteOption>[] = [
  { value: "CurvedQuotes", label: "Curved quotes" },
  { value: "Guillemets", label: "Guillemets" },
  { value: "CurvedSingleQuotesWithQ", label: "Curved quotes with <q>" },
];

const STOPS: RadioOption<StopOption | "AsIs">[] = [
  { value: "Horizontal", label: "Horizontal" },
  { value: "HorizontalWithSlashes", label: "Horizontal with slashes" },
  { value: "Vertical", label: "Vertical" },
  { value: "AsIs", label: "As is" },
];

interface OptionsPanelProps {
  state: AppState;
  dispatch: Dispatch;
}

export function OptionsPanel(props: OptionsPanelProps) {
  const isCustom = () => props.state.preset === "custom";
  const opts = () => props.state.lastCustomOptions;
  const hanjaActive = () => isCustom() && opts().hanja !== null;
  const arrowActive = () => isCustom() && opts().arrow !== null;
  const dictionarySize = () => Object.keys(props.state.customDictionary).length;

  function updateCustom(partial: Partial<CustomOptions>) {
    props.dispatch({
      type: "SET_CUSTOM_OPTIONS",
      options: { ...opts(), ...partial },
    });
  }

  function setCite(value: string) {
    const map: Record<string, CiteOption | null> = {
      "": null,
      AngleQuotes: "AngleQuotes",
      AngleQuotesWithCite: "AngleQuotesWithCite",
      CornerBrackets: "CornerBrackets",
      CornerBracketsWithCite: "CornerBracketsWithCite",
    };
    updateCustom({ cite: map[value] ?? null });
  }

  function toggleArrow(checked: boolean) {
    updateCustom({
      arrow: checked ? { bidirArrow: true, doubleArrow: true } : null,
    });
  }

  function toggleBidir(checked: boolean) {
    updateCustom({
      arrow: {
        bidirArrow: checked,
        doubleArrow: opts().arrow?.doubleArrow ?? false,
      },
    });
  }

  function toggleDouble(checked: boolean) {
    updateCustom({
      arrow: {
        bidirArrow: opts().arrow?.bidirArrow ?? false,
        doubleArrow: checked,
      },
    });
  }

  function toggleEllipsis(checked: boolean) {
    updateCustom({ ellipsis: checked });
  }

  function toggleEmDash(checked: boolean) {
    updateCustom({ emDash: checked });
  }

  function setHanjaRendering(value: string) {
    const map: Record<string, HanjaRenderingOption | null> = {
      "": null,
      HangulOnly: "HangulOnly",
      HanjaInParentheses: "HanjaInParentheses",
      DisambiguatingHanjaInParentheses: "DisambiguatingHanjaInParentheses",
      HanjaInRuby: "HanjaInRuby",
    };
    const rendering = map[value];
    if (rendering === null) {
      updateCustom({ hanja: null });
    } else {
      updateCustom({
        hanja: {
          rendering,
          reading: opts().hanja?.reading ?? {
            initialSoundLaw: true,
            useDictionaries: new Set<string>(),
            dictionary: {},
          },
        },
      });
    }
  }

  function toggleISL(checked: boolean) {
    const { hanja } = opts();
    if (!hanja) return;
    updateCustom({
      hanja: {
        ...hanja,
        reading: { ...hanja.reading, initialSoundLaw: checked },
      },
    });
  }

  function toggleKrStdict(checked: boolean) {
    const { hanja } = opts();
    if (!hanja) return;
    const dicts = new Set(hanja.reading.useDictionaries);
    if (checked) {
      dicts.add("kr-stdict");
    } else {
      dicts.delete("kr-stdict");
    }
    updateCustom({
      hanja: {
        ...hanja,
        reading: { ...hanja.reading, useDictionaries: dicts },
      },
    });
  }

  function setContentType(value: string) {
    props.dispatch({ type: "SET_CONTENT_TYPE", contentType: value as ContentType });
  }

  return (
    <>
      <form class="grid gap-x-8 gap-y-4 md:grid-cols-2">
        <OptionRow label="Preset" class="md:col-span-2">
          <OptionRadios
            label="Preset"
            value={props.state.preset}
            options={PRESETS}
            onChange={(preset) => props.dispatch({ type: "SET_PRESET", preset })}
          />
        </OptionRow>

        <OptionRow label="Quotes">
          <OptionRadios
            label="Quotes"
            value={isCustom() ? opts().quote : null}
            options={QUOTES}
            disabled={!isCustom()}
            onChange={(quote) => updateCustom({ quote })}
          />
        </OptionRow>
        <OptionRow label="Punctuation">
          <OptionCheckbox
            label="Ellipsis"
            disabled={!isCustom()}
            checked={isCustom() && opts().ellipsis}
            onChange={toggleEllipsis}
          />
          <OptionCheckbox
            label="Em dash"
            disabled={!isCustom()}
            checked={isCustom() && opts().emDash}
            onChange={toggleEmDash}
          />
        </OptionRow>

        <OptionRow label="Arrow">
          <OptionCheckbox
            label="Arrow"
            disabled={!isCustom()}
            checked={arrowActive()}
            onChange={toggleArrow}
          />
          <OptionCheckbox
            label="Bidirection"
            disabled={!arrowActive()}
            checked={arrowActive() && (opts().arrow?.bidirArrow ?? false)}
            onChange={toggleBidir}
          />
          <OptionCheckbox
            label="Double"
            disabled={!arrowActive()}
            checked={arrowActive() && (opts().arrow?.doubleArrow ?? false)}
            onChange={toggleDouble}
          />
        </OptionRow>
        <OptionRow label="Citation">
          <NativeSelect
            class="w-full"
            aria-label="Citation"
            disabled={!isCustom()}
            value={isCustom() ? (opts().cite ?? "") : ""}
            onChange={(e) => setCite(e.currentTarget.value)}
          >
            <NativeSelectOption value="">As is</NativeSelectOption>
            <NativeSelectOption value="AngleQuotes">Angle quotes</NativeSelectOption>
            <NativeSelectOption value="AngleQuotesWithCite">
              Angle quotes with &lt;cite&gt;
            </NativeSelectOption>
            <NativeSelectOption value="CornerBrackets">Corner brackets</NativeSelectOption>
            <NativeSelectOption value="CornerBracketsWithCite">
              Corner brackets with &lt;cite&gt;
            </NativeSelectOption>
          </NativeSelect>
        </OptionRow>

        <OptionRow label="Hanja" class="md:col-span-2">
          <NativeSelect
            class="w-full md:w-72"
            aria-label="Hanja"
            disabled={!isCustom()}
            value={(isCustom() && opts().hanja?.rendering) || ""}
            onChange={(e) => setHanjaRendering(e.currentTarget.value)}
          >
            <NativeSelectOption value="">As is</NativeSelectOption>
            <NativeSelectOption value="HangulOnly">Hangul only</NativeSelectOption>
            <NativeSelectOption value="HanjaInParentheses">Hanja in parentheses</NativeSelectOption>
            <NativeSelectOption value="DisambiguatingHanjaInParentheses">
              Disambiguating hanja in parentheses
            </NativeSelectOption>
            <NativeSelectOption value="HanjaInRuby">Hanja in &lt;ruby&gt;</NativeSelectOption>
          </NativeSelect>
          <Button
            variant="outline"
            disabled={!hanjaActive()}
            onClick={() => props.dispatch({ type: "SHOW_CUSTOM_DICTIONARY" })}
          >
            Custom dictionary ({dictionarySize()})
          </Button>
          <OptionCheckbox
            label="Initial Sound Law"
            disabled={!hanjaActive()}
            checked={hanjaActive() && (opts().hanja?.reading.initialSoundLaw ?? false)}
            onChange={toggleISL}
          />
          <OptionCheckbox
            label="South Korean Standard Dictionary"
            disabled={!hanjaActive()}
            checked={
              hanjaActive() && (opts().hanja?.reading.useDictionaries.has("kr-stdict") ?? false)
            }
            onChange={toggleKrStdict}
          />
        </OptionRow>

        <OptionRow label="Stop">
          <OptionRadios
            label="Stop"
            value={isCustom() ? (opts().stop ?? "AsIs") : null}
            options={STOPS}
            disabled={!isCustom()}
            onChange={(stop) => updateCustom({ stop: stop === "AsIs" ? null : stop })}
          />
        </OptionRow>
        <OptionRow label="Type">
          <NativeSelect
            class="w-full"
            aria-label="Type"
            value={props.state.source.contentType}
            onChange={(e) => setContentType(e.currentTarget.value)}
          >
            <NativeSelectOption value="text/html">HTML</NativeSelectOption>
            <NativeSelectOption value="application/xhtml+xml">XHTML</NativeSelectOption>
            <NativeSelectOption value="text/plain">Plain text</NativeSelectOption>
            <NativeSelectOption value="text/markdown">Markdown</NativeSelectOption>
          </NativeSelect>
        </OptionRow>
      </form>
      <CustomDictionaryModal
        show={props.state.customDictionaryModalOpen}
        source={props.state.customDictionarySource}
        entryCount={dictionarySize()}
        dispatch={props.dispatch}
      />
    </>
  );
}
