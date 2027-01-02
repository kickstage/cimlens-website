// The plugins CIMlens comes with, as the plugins page lists them, and what a plugin can bring. Both follow
// the CIMlens repository: its `plugins/` folder and `docs/plugins/index.md`.
export interface Plugin {
  name: string;
  text: string;
  /** The feature page that shows what the plugin does. */
  feature: string;
}

export const plugins: Plugin[] = [
  {
    name: "CIMXML",
    text: "Reads CGMES 2.4.15 and 3.0 files, folders and zip archives, and writes them back unchanged except for your edits.",
    feature: "browse",
  },
  {
    name: "Rules",
    text: "Runs SHACL rule sets, such as ENTSO-E's for the application profiles and QoCDC, on the loaded model.",
    feature: "validation",
  },
  {
    name: "Query",
    text: "Answers SPARQL from the model's own indexes, without copying it into a triple store.",
    feature: "query",
  },
  {
    name: "Differences",
    text: "Writes your edits as difference models, as IEC 61970-552 defines them.",
    feature: "compare",
  },
  {
    name: "Diagrams",
    text: "Draws the diagram layout profile a model brings along, as lines and symbols.",
    feature: "diagrams-and-map",
  },
  {
    name: "Map",
    text: "Puts substations and lines on a map from the geographical location profile.",
    feature: "diagrams-and-map",
  },
  {
    name: "Curves",
    text: "Gathers the points of tap changer tables and capability curves into rows you can read and plot.",
    feature: "curves",
  },
  {
    name: "Regions",
    text: "Exports everything that belongs to one geographical region as a model of its own.",
    feature: "regions",
  },
  {
    name: "MCP",
    text: "Connects AI assistants on the same computer: to the standards freely, to your model only after CIMlens has asked you.",
    feature: "ai-assistants",
  },
];

export const kinds = [
  { name: "Data source", text: "A place models come from besides files, such as a database or a service. It appears under File as \"Open from …\"." },
  { name: "Format", text: "A kind of file models are read from, offered in the dialog for opening files." },
  { name: "Exporter", text: "A format the model, or something about it, goes out as, under File > Export." },
  { name: "Check", text: "Findings of your own that join the problems list beside the built-in ones." },
  { name: "Command", text: "Something to do with the loaded model. It can answer with a message, a table, an object to show, or changes to the model." },
  { name: "User interface", text: "Dialogs of its own, and sections on the page of an object." },
];
