import { OptionCheck } from "./OptionCheck";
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
} from "../types";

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

  function setQuote(quote: QuoteOption) {
    updateCustom({ quote });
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

  function setStop(value: string) {
    const map: Record<string, StopOption | null> = {
      "": null,
      Horizontal: "Horizontal",
      HorizontalWithSlashes: "HorizontalWithSlashes",
      Vertical: "Vertical",
    };
    updateCustom({ stop: map[value] ?? null });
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
      <form>
        {/* Row 1: Preset */}
        <div class="row mb-2">
          <label class="form-label col-form-label col-sm-1">Preset</label>
          <div class="col-sm-11 mt-2">
            <OptionCheck
              id="preset-ko-kr"
              type="radio"
              name="preset"
              label="South Korean"
              checked={props.state.preset === "ko-kr"}
              onChange={() => props.dispatch({ type: "SET_PRESET", preset: "ko-kr" })}
            />
            <OptionCheck
              id="preset-ko-kp"
              type="radio"
              name="preset"
              label="North Korean"
              checked={props.state.preset === "ko-kp"}
              onChange={() => props.dispatch({ type: "SET_PRESET", preset: "ko-kp" })}
            />
            <OptionCheck
              id="preset-custom"
              type="radio"
              name="preset"
              label="Custom"
              checked={props.state.preset === "custom"}
              onChange={() => props.dispatch({ type: "SET_PRESET", preset: "custom" })}
            />
          </div>
        </div>

        {/* Row 2: Quotes + Punctuation */}
        <div class="row mb-2">
          <label class="form-label col-form-label col-sm-1">Quotes</label>
          <div class="col-sm-6 mt-2">
            <OptionCheck
              id="quote-curved"
              type="radio"
              name="quote"
              label="Curved quotes"
              disabled={!isCustom()}
              checked={isCustom() && opts().quote === "CurvedQuotes"}
              onChange={() => setQuote("CurvedQuotes")}
            />
            <OptionCheck
              id="quote-guillemets"
              type="radio"
              name="quote"
              label="Guillemets"
              disabled={!isCustom()}
              checked={isCustom() && opts().quote === "Guillemets"}
              onChange={() => setQuote("Guillemets")}
            />
            <OptionCheck
              id="quote-curved-q"
              type="radio"
              name="quote"
              label={<>Curved quotes with &lt;q&gt;</>}
              disabled={!isCustom()}
              checked={isCustom() && opts().quote === "CurvedSingleQuotesWithQ"}
              onChange={() => setQuote("CurvedSingleQuotesWithQ")}
            />
          </div>
          <label class="form-label col-form-label col-sm-1">Punctuation</label>
          <div class="col-sm-4 mt-2">
            <OptionCheck
              id="punct-ellipsis"
              type="checkbox"
              label="Ellipsis"
              disabled={!isCustom()}
              checked={isCustom() && opts().ellipsis}
              onChange={toggleEllipsis}
            />
            <OptionCheck
              id="punct-em-dash"
              type="checkbox"
              label="Em dash"
              disabled={!isCustom()}
              checked={isCustom() && opts().emDash}
              onChange={toggleEmDash}
            />
          </div>
        </div>

        {/* Row 3: Arrow + Citation */}
        <div class="row mb-2">
          <label class="form-label col-form-label col-sm-1">Arrow</label>
          <div class="col-sm-6 mt-2">
            <OptionCheck
              id="arrow-toggle"
              type="checkbox"
              label="Arrow"
              disabled={!isCustom()}
              checked={arrowActive()}
              onChange={toggleArrow}
            />
            <OptionCheck
              id="arrow-bidir"
              type="checkbox"
              label="Bidirection"
              disabled={!arrowActive()}
              checked={arrowActive() && (opts().arrow?.bidirArrow ?? false)}
              onChange={toggleBidir}
            />
            <OptionCheck
              id="arrow-double"
              type="checkbox"
              label="Double"
              disabled={!arrowActive()}
              checked={arrowActive() && (opts().arrow?.doubleArrow ?? false)}
              onChange={toggleDouble}
            />
          </div>
          <label class="form-label col-form-label col-sm-1">Citation</label>
          <div class="col-sm-4">
            <select
              class="form-select"
              disabled={!isCustom()}
              value={isCustom() ? (opts().cite ?? "") : ""}
              onChange={(e) => setCite(e.currentTarget.value)}
            >
              <option value="">As is</option>
              <option value="AngleQuotes">Angle quotes</option>
              <option value="AngleQuotesWithCite">Angle quotes with &lt;cite&gt;</option>
              <option value="CornerBrackets">Corner brackets</option>
              <option value="CornerBracketsWithCite">Corner brackets with &lt;cite&gt;</option>
            </select>
          </div>
        </div>

        {/* Row 4: Hanja */}
        <div class="row mb-2">
          <label class="form-label col-form-label col-sm-1">Hanja</label>
          <div class="col-sm-4">
            <select
              class="form-select"
              disabled={!isCustom()}
              value={(isCustom() && opts().hanja?.rendering) || ""}
              onChange={(e) => setHanjaRendering(e.currentTarget.value)}
            >
              <option value="">As is</option>
              <option value="HangulOnly">Hangul only</option>
              <option value="HanjaInParentheses">Hanja in parentheses</option>
              <option value="DisambiguatingHanjaInParentheses">
                Disambiguating hanja in parentheses
              </option>
              <option value="HanjaInRuby">Hanja in &lt;ruby&gt;</option>
            </select>
          </div>
          <div class="col-sm-2">
            <button
              type="button"
              class="btn btn-outline-secondary btn-sm p-2"
              disabled={!hanjaActive()}
              onClick={() => props.dispatch({ type: "SHOW_CUSTOM_DICTIONARY" })}
            >
              Custom dictionary ({dictionarySize()})
            </button>
          </div>
          <div class="col-sm-5 mt-2">
            <OptionCheck
              id="hanja-isl"
              type="checkbox"
              label="Initial Sound Law"
              disabled={!hanjaActive()}
              checked={hanjaActive() && (opts().hanja?.reading.initialSoundLaw ?? false)}
              onChange={toggleISL}
            />
            <OptionCheck
              id="hanja-kr-stdict"
              type="checkbox"
              label="South Korean Standard Dictionary"
              disabled={!hanjaActive()}
              checked={
                hanjaActive() && (opts().hanja?.reading.useDictionaries.has("kr-stdict") ?? false)
              }
              onChange={toggleKrStdict}
            />
          </div>
        </div>

        {/* Row 5: Stop + Type */}
        <div class="row mb-2">
          <label class="form-label col-form-label col-sm-1">Stop</label>
          <div class="col-sm-6 mt-2">
            <OptionCheck
              id="stop-horizontal"
              type="radio"
              name="stop"
              label="Horizontal"
              disabled={!isCustom()}
              checked={isCustom() && opts().stop === "Horizontal"}
              onChange={() => setStop("Horizontal")}
            />
            <OptionCheck
              id="stop-horizontal-slashes"
              type="radio"
              name="stop"
              label="Horizontal with slashes"
              disabled={!isCustom()}
              checked={isCustom() && opts().stop === "HorizontalWithSlashes"}
              onChange={() => setStop("HorizontalWithSlashes")}
            />
            <OptionCheck
              id="stop-vertical"
              type="radio"
              name="stop"
              label="Vertical"
              disabled={!isCustom()}
              checked={isCustom() && opts().stop === "Vertical"}
              onChange={() => setStop("Vertical")}
            />
            <OptionCheck
              id="stop-as-is"
              type="radio"
              name="stop"
              label="As is"
              disabled={!isCustom()}
              checked={isCustom() && opts().stop === null}
              onChange={() => setStop("")}
            />
          </div>
          <label class="form-label col-form-label col-sm-1">Type</label>
          <div class="col-sm-4">
            <select
              class="form-select"
              value={props.state.source.contentType}
              onChange={(e) => setContentType(e.currentTarget.value)}
            >
              <option value="text/html">HTML</option>
              <option value="application/xhtml+xml">XHTML</option>
              <option value="text/plain">Plain text</option>
              <option value="text/markdown">Markdown</option>
            </select>
          </div>
        </div>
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
