/**
 * Bashkit: a tiny terminal. Everything runs against a pretend file system in
 * the page, which is the point: an agent's commands stay in the sandbox.
 */
import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { hint, panel, pill } from "./frame";

const Line = Schema.Struct({ kind: Schema.Literals(["in", "out", "err"]), text: Schema.String });
type Line = typeof Line.Type;

const Model = Schema.Struct({
  draft: Schema.String,
  lines: Schema.Array(Line),
  files: Schema.Array(Schema.String),
});
type Model = typeof Model.Type;

const Msg = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Ran: {},
  Suggested: { command: Schema.String },
});

const FILES = ["README.md", "agent.ts", "notes.txt"];
const CONTENT: Record<string, string> = {
  "README.md": "bashkit: sandboxed bash for AI agents. bashkit.dev",
  "agent.ts": 'const out = await sandbox.exec("ls")',
  "notes.txt": "nothing in here touches the real machine.",
};

const run = (model: Model, input: string): Model => {
  const cmd = input.trim();
  if (cmd === "") return model;
  const echo: Line = { kind: "in", text: cmd };
  const [name, ...args] = cmd.split(/\s+/);
  const out = (text: string, kind: Line["kind"] = "out"): Model => ({
    draft: "",
    files: model.files,
    lines: [...model.lines, echo, { kind, text }].slice(-12),
  });
  switch (name) {
    case "help":
      return out("try: ls, cat README.md, pwd, whoami, echo hi, rm -rf /, clear");
    case "ls":
      return out(model.files.length === 0 ? "(empty)" : model.files.join("  "));
    case "pwd":
      return out("/sandbox");
    case "whoami":
      return out("agent");
    case "echo":
      return out(args.join(" "));
    case "clear":
      return { draft: "", files: model.files, lines: [] };
    case "cat": {
      const file = args[0] ?? "";
      return model.files.includes(file) && CONTENT[file] !== undefined
        ? out(CONTENT[file]!)
        : out(`cat: ${file || "?"}: no such file`, "err");
    }
    case "rm":
      if (args.includes("-rf")) {
        return {
          draft: "",
          files: [],
          lines: [...model.lines, echo, { kind: "out" as const, text: "removed everything in /sandbox. your computer is fine. type ls." }].slice(-12),
        };
      }
      return out("rm: try rm -rf /", "err");
    case "restore":
      return { ...out("restored the sandbox."), files: FILES };
    default:
      return out(`${name}: not in this toy. type help.`, "err");
  }
};

const INITIAL: Model = {
  draft: "",
  files: FILES,
  lines: [{ kind: "out", text: "bashkit sandbox. type help." }],
};

export const BashkitToy = Html.component({ name: "BashkitToy", model: Model, message: Msg }).make({
  init: () => INITIAL,
  update: {
    Typed: ($, { value }) => $.evolve({ draft: value }),
    Ran: ($) => $.set(run($.model, $.model.draft)),
    Suggested: ($, { command }) => $.set(run($.model, command)),
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-3").children(
      hint(h, "type a command, or tap one.", "nothing leaves the page"),
      h.div.class(panel, "bg-[#1d1c1a] border-[#1d1c1a] font-mono text-[12.5px] text-[#e9e6df]").children(
        h.div.class("flex min-h-[150px] flex-col justify-end gap-0.5").children(
          model.lines.map((line, i) =>
            h.p
              .key(`${i}`)
              .class(
                "whitespace-pre-wrap break-words",
                line.kind === "in" && "text-white",
                line.kind === "out" && "text-[#b9b3a8]",
                line.kind === "err" && "text-[#f0866b]"
              )
              .children(line.kind === "in" ? `$ ${line.text}` : line.text)
          )
        ),
        h.form.class("mt-2 flex flex-row items-center gap-2 border-t border-[#3a3833] pt-2").on("submit", Msg.Ran()).children(
          h.span.class("text-[#e07a2e]").children("$"),
          h.input
            .class("w-full bg-transparent text-[16px] sm:text-[12.5px] text-white outline-none placeholder:text-[#6b665e]")
            .attrs({ "aria-label": "Command", placeholder: "help", autocomplete: "off", spellcheck: "false", autocapitalize: "off" })
            .value(model.draft)
            .on("input", ({ value }) => Msg.Typed({ value }))
        )
      ),
      h.div.class("flex flex-row flex-wrap gap-2").children(
        (model.files.length === 0 ? ["ls", "restore"] : ["ls", "cat README.md", "rm -rf /"]).map((command) =>
          h.button
            .key(command)
            .class(pill(false), "font-mono text-[12px]")
            .attr("type", "button")
            .on("click", Msg.Suggested({ command }))
            .children(command)
        )
      )
    ),
});
