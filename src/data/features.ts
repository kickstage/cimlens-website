// The feature groups, in the order the site shows them. Each becomes a page under /features/<slug>/.
export interface Shot {
  file: string;
  alt: string;
  caption: string;
}

export interface Feature {
  slug: string;
  /** Short name, for navigation and cards. */
  name: string;
  /** The page's heading, with the term people search for. */
  title: string;
  /** Meta description and card text. */
  summary: string;
  lead: string;
  /** A section can end in a link to another page of the site. */
  sections: { heading: string; text: string; link?: { label: string; href: string } }[];
  points: string[];
  shots: Shot[];
}

export const features: Feature[] = [
  {
    slug: "browse",
    name: "Browse a model",
    title: "A CGMES viewer for whole deliveries",
    summary:
      "Open CIMXML files, folders or zip archives and read the model by containment, by class or by file, with every attribute and reference one click away.",
    lead: "Point CIMlens at a folder or a zip archive of CIMXML files and it loads the whole delivery, EQ, SSH, TP, SV, DL, GL and boundary files together, into one model you can walk through.",
    sections: [
      {
        heading: "Three ways into the same model",
        text: "The hierarchy follows containment: region, substation, voltage level, equipment, terminals. The class list shows how many objects of each class there are and opens any class as a table. The model list shows what each file contributes and what it depends on.",
      },
      {
        heading: "An object, completely",
        text: "An object's page lists its attributes grouped by the file and profile they come from, so you see at a glance that the name is from EQ and the in-service flag from SSH. Below are the attributes the standard defines but the model leaves out, and every object that refers to this one.",
      },
      {
        heading: "Tables you can work with",
        text: "Any class opens as a table with one row per object and one column per attribute. Sort it, follow references from it, and export it as CSV.",
      },
    ],
    points: [
      "CGMES 2.4.15 and CGMES 3.0",
      "Written in Rust: the whole model in memory, in native code",
      "Files, folders and zip archives, several at once",
      "Filter the whole view by profile: EQ, SSH, TP, SV, DL, GL, boundary",
      "Dangling references counted and listed as the model loads",
      "Workspace files keep what you had open",
    ],
    shots: [
      {
        file: "01-browse-object",
        alt: "CIMlens showing the containment hierarchy on the left and a power transformer with its attributes per profile and its references on the right",
        caption: "The hierarchy, and a transformer with its attributes per profile and everything that refers to it.",
      },
      {
        file: "02-class-table",
        alt: "All AC line segments of a CGMES model as a sortable table in CIMlens",
        caption: "A class as a table, ready to sort or export as CSV.",
      },
    ],
  },
  {
    slug: "search",
    name: "Find anything",
    title: "Search a CIM model by name, mRID, class or attribute",
    summary:
      "One search box finds objects by name or mRID, and classes and attributes of the schema, each with its place in the network.",
    lead: "Most questions about a model start with finding one thing. CIMlens has one search box for that, and it answers as you type.",
    sections: [
      {
        heading: "Objects, classes and attributes together",
        text: "Type part of a name or an mRID and the matching objects appear with their class and their place in the network, so two busbars of the same name are easy to tell apart. Classes and attributes of the schema are found the same way: open a class as a table, or jump to its definition.",
      },
      {
        heading: "Made for the keyboard",
        text: "Arrow keys choose, Return opens, and a modifier opens the table or the definition instead. Back and forward work as in a browser, so a detour never loses your place.",
      },
    ],
    points: [
      "Names, descriptions and mRIDs",
      "Classes and attributes of the loaded CGMES version",
      "The path of each hit: region, substation, voltage level",
      "Filters by name and class in the hierarchy as well",
    ],
    shots: [
      {
        file: "13-go-to-search",
        alt: "CIMlens search for busbar listing a class, an attribute and matching objects with their substation and voltage level",
        caption: "A search for \u201cbusbar\u201d: the class, an attribute, and every object with its place in the network.",
      },
    ],
  },
  {
    slug: "validation",
    name: "Validate",
    title: "CGMES validation with schema checks and SHACL rule sets",
    summary:
      "Every model is checked against the CGMES schema as it loads. ENTSO-E's SHACL rule sets for the application profiles and QoCDC run on request.",
    lead: "CIMlens tells you what is wrong with a model, which rule says so, and takes you to the object in one click.",
    sections: [
      {
        heading: "Schema checks as the model loads",
        text: "Attributes that do not belong to a class, references to objects that are not there, values of the wrong type: these are found while the files load and counted in the status bar before you have clicked anything.",
      },
      {
        heading: "ENTSO-E rule sets on request",
        text: "For the deeper checks, CIMlens runs SHACL rule sets: the constraints ENTSO-E publishes for the CGMES application profiles, and the quality rules of QoCDC. Choose the files to run, or take the quick ones; the rules of a profile only look at that profile's files.",
      },
      {
        heading: "Findings you can act on",
        text: "Problems are grouped by rule, filtered by profile, and open as a table that exports to CSV. Each finding links to the object it is about.",
      },
    ],
    points: [
      "Schema checks for CGMES 2.4.15 and 3.0",
      "SHACL, including SPARQL-based constraints",
      "Findings as a list or as a table, with CSV export",
    ],
    shots: [
      {
        file: "03-validation-problems",
        alt: "CIMlens problems list grouped by rule next to the same findings as a table",
        caption: "Findings grouped by rule on the left, and as a table on the right.",
      },
      {
        file: "10-rule-sets",
        alt: "CIMlens dialog listing the CGMES 3.0 constraint files of ENTSO-E to choose from",
        caption: "Choosing which of ENTSO-E's CGMES 3.0 constraint files to run.",
      },
    ],
  },
  {
    slug: "edit",
    name: "Edit",
    title: "A CGMES editor that changes only what you changed",
    summary:
      "Change values, references and whole objects with undo. Files are written back as they were, except for your edits.",
    lead: "Fixing a name, a limit or a reference should not mean opening a 200 MB XML file in a text editor. In CIMlens you edit the value where you read it.",
    sections: [
      {
        heading: "Edit in place, undo freely",
        text: "Values, references and objects can be changed, added and removed. Every edit is marked, shows the value it replaced, and can be undone or reverted one by one.",
      },
      {
        heading: "Files stay what they were",
        text: "When you export, CIMlens writes the changed files and leaves everything you did not touch as it was. A colleague comparing the old file with the new one sees your change and nothing else.",
      },
    ],
    points: [
      "Undo and redo for every change",
      "Export the changed files, or only the changes as difference models",
      "Nothing is written until you export",
    ],
    shots: [
      {
        file: "08-edit-value",
        alt: "An edited description in CIMlens with the earlier value struck through below it and a change counter in the toolbar",
        caption: "An edited value, with what it replaced and a count of pending changes.",
      },
    ],
  },
  {
    slug: "compare",
    name: "Compare and difference models",
    title: "Compare CGMES models and work with CIM difference models",
    summary:
      "Compare two models, review every change, and read or write difference models as IEC 61970-552 defines them.",
    lead: "What changed between yesterday's delivery and today's? CIMlens compares two models object by object and shows the answer as a list you can review.",
    sections: [
      {
        heading: "Compare two models",
        text: "Load a model, compare it with another, and see what was added, removed and changed, by file and by object. Each change links to the object it concerns.",
      },
      {
        heading: "Difference models in and out",
        text: "Your own edits, or the result of a comparison, can be exported as difference models in the format of IEC 61970-552, with forward and reverse differences. A difference model you receive can be applied to the loaded model and reviewed before anything is written.",
      },
    ],
    points: [
      "Changes as a list of values or as the difference model itself",
      "Apply a difference model to the loaded model",
      "Export difference models or the changed files",
      "Revert single changes before exporting",
    ],
    shots: [
      {
        file: "09-difference-model",
        alt: "A pending change shown in CIMlens as an IEC 61970-552 difference model with forward and reverse differences",
        caption: "A pending change as the difference model CIMlens would write.",
      },
    ],
  },
  {
    slug: "query",
    name: "Query",
    title: "Query CGMES models with SPARQL",
    summary:
      "A query builder for everyday questions and a SPARQL editor with completion for the rest. Results are tables that export to CSV.",
    lead: "Some questions are not a search: how many transformers per substation, which lines lack a limit. CIMlens answers them with queries over the loaded model.",
    sections: [
      {
        heading: "Build a query without writing one",
        text: "Pick a class, add conditions, choose the columns and the order. The builder covers the everyday questions and shows the result as you go.",
      },
      {
        heading: "SPARQL when you need it",
        text: "The code editor runs SPARQL over the model. The model's prefixes are already declared, and completion knows the classes and attributes of the loaded CGMES version. Queries can be saved with the workspace and come with examples to start from.",
      },
      {
        heading: "Not fluent in SPARQL? Ask your AI assistant",
        text: "Connect the AI assistant you already use, such as Claude, and put the question in your own words. It reads the schema and puts the query into the Query page for you to run, so the result stays on your screen. If you let it work with the model, which CIMlens asks you about first, it can run the query itself and explain what came back.",
        link: { label: "AI assistants and what they may see", href: "/features/ai-assistants/" },
      },
    ],
    points: [
      "SELECT queries with aggregates, grouping and ordering",
      "Completion for classes and attributes",
      "Saved queries and examples",
      "Or ask an AI assistant to write the query",
      "Results as tables, with CSV export",
    ],
    shots: [
      {
        file: "06-sparql-query",
        alt: "A SPARQL query in CIMlens counting the objects of each class, with the result table below",
        caption: "Counting objects by class with SPARQL.",
      },
    ],
  },
  {
    slug: "diagrams-and-map",
    name: "Diagrams and map",
    title: "CGMES diagram layout and geographical location, drawn",
    summary:
      "CIMlens draws the diagram layout (DL) and geographical location (GL) profiles a model carries, and jumps between a symbol and its object.",
    lead: "When a model comes with diagram layout or geographical location data, CIMlens draws it, so you can see where an object sits instead of reading coordinates.",
    sections: [
      {
        heading: "Diagrams from the DL profile",
        text: "The diagrams a model defines are drawn with symbols for busbars, lines, transformers, switches, generators and loads. Click a symbol to open its object, or go from an object to its place in the diagram. Diagrams export as SVG.",
      },
      {
        heading: "A map from the GL profile",
        text: "Substations and lines with geographical locations appear on a map, coloured by voltage level, with a legend to switch levels on and off.",
      },
    ],
    points: [
      "Draws what the model defines; it does not invent a layout",
      "From symbol to object and back",
      "SVG export",
      "Voltage levels as map layers",
    ],
    shots: [
      {
        file: "04-diagram",
        alt: "A diagram of a CGMES test model drawn by CIMlens from its diagram layout profile",
        caption: "A diagram drawn from the model's diagram layout profile.",
      },
      {
        file: "05-map",
        alt: "Lines of a CGMES test model on a map in CIMlens, coloured by voltage level",
        caption: "Lines on the map, coloured by voltage level.",
      },
    ],
  },
  {
    slug: "standards",
    name: "Read the standard",
    title: "A CGMES and CIM class reference on your desktop",
    summary:
      "Browse the classes, attributes and enumerations of CGMES 2.4.15, CGMES 3.0 and ENTSO-E's network code profiles, with documentation and inheritance diagrams. No model needed.",
    lead: "What does the standard say about this class, which profile does that attribute belong to, and is it required? CIMlens answers from the published schemas, with or without a model open.",
    sections: [
      {
        heading: "Open a standard without any data",
        text: "The welcome screen opens CGMES 2.4.15, CGMES 3.0 or the network code profiles on their own. The Studio lists the packages of the standard, and a search finds any class or attribute by name. Buttons for EQ, SSH, TP, SV and the other profiles narrow the list to one of them.",
      },
      {
        heading: "A class, as the standard defines it",
        text: "The page of a class has its description, the profiles it appears in and its identifier. A diagram shows what it inherits from and which classes refer to it. Below are its own attributes and associations and the inherited ones, each with datatype, unit, multiplicity, profile and description.",
      },
      {
        heading: "Next to your model",
        text: "With a model loaded, the same pages say how the model uses the standard: how many objects each class has, and how many of them set each attribute. “Show Class in Studio” takes you from any object to its definition, and from a class page you get back to its objects.",
        link: { label: "More on browsing a model", href: "/features/browse/" },
      },
      {
        heading: "The standards themselves",
        text: "CGMES 2.4.15 and 3.0 come with CIMlens. The network code profiles, with contingencies, remedial actions, assessed elements and schedules, are downloaded from ENTSO-E's library on GitHub when you ask for them. RDFS files of your own, such as a vendor extension, can be added and read the same way.",
        link: { label: "Define profiles of your own", href: "/features/studio/" },
      },
    ],
    points: [
      "CGMES 2.4.15 and 3.0 built in, network code profiles on request",
      "Documentation, datatypes, units and multiplicities",
      "Inheritance and associations as a diagram",
      "Search across classes and attributes, filter by profile",
      "Works without a model",
    ],
    shots: [
      {
        file: "17-standard-class",
        alt: "The class PowerTransformer of CGMES 3.0 in CIMlens: search results on the left, the description, an inheritance diagram and the attributes with datatype and multiplicity on the right",
        caption: "PowerTransformer in CGMES 3.0: description, inheritance, and every attribute with its profile, datatype and multiplicity.",
      },
      {
        file: "07-studio-schema",
        alt: "The class ACLineSegment in the CGMES 3.0 schema in CIMlens with its documentation and an inheritance diagram",
        caption: "The diagram counts the objects the loaded model has of each class.",
      },
    ],
  },
  {
    slug: "studio",
    name: "Profiles of your own",
    title: "Define CIM profiles and extensions of your own",
    summary:
      "Describe what your models add to the CIM: classes, attributes, enumerations and profiles of your own, checked against the loaded model as you write them.",
    lead: "Every TSO and DSO extends the CIM somewhere. The Studio is where you describe what you added to it.",
    sections: [
      {
        heading: "On top of the standard",
        text: "The Studio shows the schema the model is read against, and a project of yours is laid over it. What you define gets a description and a datatype, is checked, and no longer counts as unknown.",
        link: { label: "Reading the standard in the Studio", href: "/features/standards/" },
      },
      {
        heading: "Extensions as a project",
        text: "A project adds classes, enumerations, attributes and associations of your own, or makes a multiplicity of the standard stricter. The loaded model is checked against it as you go, and the project is saved with the workspace so a team can share it.",
      },
    ],
    points: [
      "Laid over CGMES 2.4.15 or 3.0",
      "Definitions proposed from how the model uses them",
      "Your own classes, attributes and enumerations",
      "The model is validated against your profile",
    ],
    shots: [
      {
        file: "07-studio-schema",
        alt: "The class ACLineSegment in the CGMES 3.0 schema in CIMlens with its documentation and an inheritance diagram",
        caption: "ACLineSegment in the CGMES 3.0 schema: documentation, inheritance and how many objects the model has.",
      },
    ],
  },
  {
    slug: "curves",
    name: "Curves and tables",
    title: "Tap changer tables and capability curves, drawn and listed",
    summary:
      "CIM spreads a tap changer table or a capability curve over one object per point. CIMlens gathers the points into a chart and a table on the owner's page.",
    lead: "In CIMXML a tap changer table with 31 steps is 32 objects, and a capability curve is a curve plus one object per point. CIMlens puts them back together, so you read a table as a table and a curve as a curve.",
    sections: [
      {
        heading: "On the page of the object that owns the points",
        text: "Open a ratio or phase tap changer table, a reactive capability curve or a non-linear shunt compensator, and its page has a Points section: the values as rows, ordered along the step or the x value, and the columns that change drawn as lines above them.",
      },
      {
        heading: "Units and shape as the model states them",
        text: "A curve's units come from the curve itself, and a curve that holds its value between points is drawn in steps. Columns that are the same at every point are named once instead of being drawn as a flat line.",
      },
      {
        heading: "Still the objects they are",
        text: "Every row is an object of the model. Click a row to open that point with its attributes and the file it comes from, and edit it like any other object.",
        link: { label: "More on editing", href: "/features/edit/" },
      },
    ],
    points: [
      "Ratio and phase tap changer tables",
      "Reactive capability curves",
      "Non-linear shunt compensator points",
      "Chart and table on one page, each row a link to its point",
    ],
    shots: [
      {
        file: "14-tap-changer-table",
        alt: "A ratio tap changer table in CIMlens: charts of ratio and reactance against the step above the table of 31 points",
        caption: "A ratio tap changer table: 31 point objects read as one table.",
      },
      {
        file: "15-capability-curve",
        alt: "A reactive capability curve in CIMlens with its two reactive power limits drawn against active power and the three points listed below",
        caption: "A generator's reactive capability curve, with the units the curve states.",
      },
    ],
  },
  {
    slug: "regions",
    name: "Export a region",
    title: "Split a CGMES model by region",
    summary:
      "Write everything that belongs to one geographical region or subregion as a model of its own, or split the whole model into a folder per region.",
    lead: "A merged model is often more than you need. CIMlens cuts out one geographical region, with everything that belongs to it, and writes it as the same kinds of files the model came in.",
    sections: [
      {
        heading: "Choose a region, see what you get",
        text: "File > Export > Region lists the regions and subregions with their substations. Choose one and the dialog says how many objects, substations and tie-lines the export will hold before anything is written.",
      },
      {
        heading: "What belongs to a region",
        text: "Substations of the region and its subregions, with their voltage levels, bays, nodes and equipment. Lines and other equipment outside a substation are in when everything they connect to is in. What describes a kept object comes along, such as terminals, transformer ends, limits, measurements and state values, and so does what it needs, such as base voltages and curves with their points.",
      },
      {
        heading: "Tie-lines, your choice",
        text: "Equipment that connects the region with what lies outside is left out, or, with one tick, kept together with the nodes it ends on outside and the substations those stand in.",
      },
      {
        heading: "Or split the whole model",
        text: "Split by region or by subregion writes every one of them as a model of its own, a folder each.",
      },
    ],
    points: [
      "One region or subregion as a model of its own",
      "Object, substation and tie-line counts before you export",
      "Tie-lines included or left out",
      "Split the whole model into a folder per region",
    ],
    shots: [
      {
        file: "16-region-export",
        alt: "The Export region dialog of CIMlens listing regions and subregions with their substations, one region chosen and tie-lines included",
        caption: "Choosing a region: the dialog counts what the export will hold.",
      },
    ],
  },
  {
    slug: "ai-assistants",
    name: "AI assistants",
    title: "Ask an AI assistant about your CGMES model, and decide whether it may see it",
    summary:
      "A built-in MCP server connects the AI assistant you already use. It reads the standards freely; before it reads or changes the data of a workspace, CIMlens asks you.",
    lead: "You do not have to know SPARQL or the CIM class names to question a model. Connect an AI assistant such as Claude and ask in your own words. Whether it gets to see your data is your decision, and CIMlens asks you for it once per workspace.",
    sections: [
      {
        heading: "Your data stays put until you say otherwise",
        text: "What an assistant reads goes to whoever runs the AI model behind it. So an assistant you connect starts with the CGMES standards, your own profiles and the Studio, and sees nothing of the model you have open.",
      },
      {
        heading: "Asked once per workspace",
        text: "The first time an assistant wants to read or change the data of a workspace, CIMlens asks you in that window, and the assistant waits for your answer. Allow it, and it can read objects and values, run queries, rule sets and exports, and change the model. Decline, and it gets nothing of that workspace and is told so. There are no levels to configure and nothing to remember to switch off.",
      },
      {
        heading: "The answer stays with the workspace",
        text: "Your answer is saved with the workspace, so a delivery you declined stays closed to assistants while they work on your other models. The status bar says how things stand for the model in front, and is where you change your mind. A model without a saved workspace is asked about again in the next window.",
      },
      {
        heading: "Queries written for you, results that stay on your screen",
        text: "An assistant can write a query for you even where you keep the data to yourself. Ask “which lines have no current limit?” and it looks up the classes in the schema and puts the SPARQL into the Query page. You run it, and the result stays on your screen. The assistant is told only whether the query is well-formed.",
        link: { label: "More on queries", href: "/features/query/" },
      },
      {
        heading: "Local, and undoable",
        text: "The server is off until you switch it on, listens on your computer only, and lets in only clients with the token from the settings. A change an assistant makes is an edit like your own: it shows under Review Changes and can be undone.",
      },
    ],
    points: [
      "Works with MCP clients such as Claude",
      "Standards and profiles without asking",
      "Your data only after you allow it, per workspace",
      "The status bar shows what assistants get",
      "Off by default, local only, protected by a token",
    ],
    shots: [
      {
        file: "18-mcp-ask",
        alt: "CIMlens asking whether AI clients may work with the open model, with the buttons Don't allow and Allow for this workspace",
        caption: "The first time an assistant wants your data, CIMlens asks. Behind the question: a query the assistant handed over, run by the user.",
      },
      {
        file: "19-mcp-status",
        alt: "The status bar of CIMlens saying that AI clients can work with this model, with buttons to stop sharing or to be asked again",
        caption: "The status bar says what assistants get of the model in front, and lets you take it back.",
      },
      {
        file: "20-mcp-settings",
        alt: "The MCP settings of CIMlens: one switch to run the server, the state of this workspace, and the lines to set up a client",
        caption: "The settings: one switch, and the lines to set up your assistant.",
      },
    ],
  },
];
