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
  /** What the sections do not say. Empty when they say it all. */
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
    lead: "Open a folder or a zip archive of CIMXML files. CIMlens loads EQ, SSH, TP, SV, DL, GL and the boundary files as one model.",
    sections: [
      {
        heading: "Three ways into the same model",
        text: "The hierarchy follows containment, from region down to terminals. The class list counts the objects of each class. The model list shows what each file contributes and which files it depends on.",
      },
      {
        heading: "An object, completely",
        text: "Attributes are grouped by the file and profile they come from, so you can see that the name is from EQ and the in-service flag from SSH. Below them: the attributes the standard defines but the model leaves out, and every object that refers to this one.",
      },
      {
        heading: "Tables you can work with",
        text: "Any class opens as a table, one row per object and one column per attribute. Sort it, follow its references, export it as CSV.",
      },
    ],
    points: [
      "CGMES 2.4.15 and CGMES 3.0",
      "Several files, folders or archives at once",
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
    lead: "One search box for objects, classes and attributes. It answers as you type.",
    sections: [
      {
        heading: "Objects, classes and attributes together",
        text: "Type part of a name or an mRID. Each hit comes with its class and its place in the network, which tells two busbars of the same name apart. Classes and attributes of the schema turn up in the same list.",
      },
      {
        heading: "Made for the keyboard",
        text: "Arrow keys choose and Return opens. A modifier key opens the table or the definition instead. Back and forward work as in a browser.",
      },
    ],
    points: [
      "Descriptions are searched as well as names and mRIDs",
      "The hierarchy filters by name and class too",
    ],
    shots: [
      {
        file: "13-go-to-search",
        alt: "CIMlens search for busbar listing a class, an attribute and matching objects with their substation and voltage level",
        caption: "A search for \"busbar\": the class, an attribute, and every object with its place in the network.",
      },
    ],
  },
  {
    slug: "validation",
    name: "Validate",
    title: "CGMES validation with schema checks and SHACL rule sets",
    summary:
      "Every model is checked against the CGMES schema as it loads. ENTSO-E's SHACL rule sets for the application profiles and QoCDC run on request.",
    lead: "Every finding names the rule it breaks and links to the object it is about.",
    sections: [
      {
        heading: "Schema checks as the model loads",
        text: "Attributes that do not belong to a class, references to missing objects and values of the wrong type are found while the files load. The status bar has the count before you click anything.",
      },
      {
        heading: "ENTSO-E rule sets on request",
        text: "CIMlens runs the SHACL constraints ENTSO-E publishes for the CGMES application profiles, and the QoCDC quality rules. You choose which files to run. The rules of a profile only look at that profile's files.",
      },
      {
        heading: "Findings as a list or a table",
        text: "Problems are grouped by rule and can be filtered by profile. The same findings open as a table that exports to CSV.",
      },
    ],
    points: [
      "Schema checks for CGMES 2.4.15 and 3.0",
      "SHACL, including SPARQL-based constraints",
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
    lead: "Fix a name, a limit or a reference where you read it, instead of in a 200 MB XML file in a text editor.",
    sections: [
      {
        heading: "Edit in place, undo freely",
        text: "Change, add and remove values, references and objects. Every edit is marked and shows the value it replaced. Undo it, or revert single edits later.",
      },
      {
        heading: "Files stay what they were",
        text: "Export writes the changed files and leaves everything you did not touch as it was. A diff of the old file against the new one shows your change and nothing else.",
      },
    ],
    points: [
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
    lead: "CIMlens compares two models object by object, for example yesterday's delivery with today's, and lists what differs.",
    sections: [
      {
        heading: "Compare two models",
        text: "The comparison lists what was added, removed and changed, by file and by object. Each change links to its object.",
      },
      {
        heading: "Difference models in and out",
        text: "Export your edits, or the result of a comparison, as IEC 61970-552 difference models with forward and reverse differences. Apply a difference model you received to the loaded model and review it before anything is written.",
      },
    ],
    points: [
      "Changes as a list of values or as the difference model itself",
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
    lead: "How many transformers per substation? Which lines lack a limit? Questions like these are queries over the loaded model.",
    sections: [
      {
        heading: "Build a query without writing one",
        text: "Pick a class, add conditions, choose columns and order. The result updates as you go.",
      },
      {
        heading: "SPARQL when you need it",
        text: "The editor runs SPARQL over the model. Prefixes are already declared, and completion knows the classes and attributes of the loaded CGMES version. Queries are saved with the workspace, and there are examples to start from.",
      },
      {
        heading: "Not fluent in SPARQL? Ask your AI assistant",
        text: "Connect the AI assistant you already use, such as Claude, and ask in your own words. It reads the schema and puts the query into the Query page for you to run, so the result stays on your screen. If you allow it to work with the model, it can run the query itself and explain the result.",
        link: { label: "AI assistants and what they may see", href: "/features/ai-assistants/" },
      },
    ],
    points: [
      "SELECT queries with aggregates, grouping and ordering",
      "Results are tables that export to CSV",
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
    lead: "If a model carries diagram layout or geographical location data, CIMlens draws it.",
    sections: [
      {
        heading: "Diagrams from the DL profile",
        text: "The model's diagrams are drawn with symbols for busbars, lines, transformers, switches, generators and loads. Click a symbol to open its object, or go from an object to its place in the diagram.",
      },
      {
        heading: "A map from the GL profile",
        text: "Substations and lines with geographical locations appear on a map, coloured by voltage level, with a legend to switch levels on and off.",
      },
    ],
    points: [
      "Draws what the model defines and does not invent a layout",
      "Diagrams export as SVG",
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
    lead: "Which profile does an attribute belong to, and is it required? CIMlens answers from the published schemas, with or without a model open.",
    sections: [
      {
        heading: "Open a standard without any data",
        text: "The welcome screen opens CGMES 2.4.15, CGMES 3.0 or the network code profiles on their own. The Studio lists the packages, search finds any class or attribute by name, and a row of profile buttons narrows the list to EQ, SSH, TP, SV or another profile.",
      },
      {
        heading: "A class, as the standard defines it",
        text: "A class page has the description, the profiles the class appears in, and a diagram of what it inherits from and which classes refer to it. Its own and its inherited attributes and associations follow, each with datatype, unit, multiplicity and profile.",
      },
      {
        heading: "Next to your model",
        text: "With a model loaded, the same pages count how many objects each class has and how many of them set each attribute. \"Show Class in Studio\" takes you from an object to its definition, and the class page leads back to its objects.",
        link: { label: "More on browsing a model", href: "/features/browse/" },
      },
      {
        heading: "The standards themselves",
        text: "CGMES 2.4.15 and 3.0 come with CIMlens. The network code profiles (contingencies, remedial actions, assessed elements, schedules) are downloaded from ENTSO-E's library on GitHub when you ask for them. You can add RDFS files of your own, such as a vendor extension.",
        link: { label: "Define profiles of your own", href: "/features/studio/" },
      },
    ],
    points: [],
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
    lead: "Every TSO and DSO extends the CIM somewhere. The Studio is where you write down what you added.",
    sections: [
      {
        heading: "On top of the standard",
        text: "The Studio shows the schema the model is read against, with your project laid over it. What you define there gets a description and a datatype, is checked, and stops being reported as unknown.",
        link: { label: "Reading the standard in the Studio", href: "/features/standards/" },
      },
      {
        heading: "Extensions as a project",
        text: "A project adds classes, enumerations, attributes and associations, or makes a multiplicity of the standard stricter. The loaded model is checked against it as you write. The project is saved with the workspace, so a team can share it.",
      },
    ],
    points: [
      "Laid over CGMES 2.4.15 or 3.0",
      "Definitions proposed from how the model uses them",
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
    lead: "In CIMXML a tap changer table with 31 steps is 32 objects, and a capability curve is one object per point. CIMlens puts them back together.",
    sections: [
      {
        heading: "On the page of the object that owns the points",
        text: "The page of a ratio or phase tap changer table, a reactive capability curve or a non-linear shunt compensator has a Points section. It lists the values as rows, ordered by step or x value, and draws the columns that change as lines above them.",
      },
      {
        heading: "Units and shape as the model states them",
        text: "Units come from the curve itself. A curve that holds its value between points is drawn in steps. A column that is the same at every point is named once and not drawn.",
      },
      {
        heading: "Still the objects they are",
        text: "Every row is an object of the model. Click it to open the point with its attributes and its file, and edit it like any other object.",
        link: { label: "More on editing", href: "/features/edit/" },
      },
    ],
    points: [],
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
    lead: "CIMlens cuts one geographical region out of a merged model, with everything that belongs to it, and writes it as the same kinds of files the model came in.",
    sections: [
      {
        heading: "Choose a region, see what you get",
        text: "File > Export > Region lists the regions and subregions with their substations. Choose one, and the dialog counts the objects, substations and tie-lines the export will hold before anything is written.",
      },
      {
        heading: "What belongs to a region",
        text: "The substations of the region and its subregions, with their voltage levels, bays, nodes and equipment. Lines and other equipment outside a substation are included when everything they connect to is. Terminals, transformer ends, limits, measurements and state values come along with the objects they describe, as do the base voltages and curves those objects need.",
      },
      {
        heading: "Tie-lines, your choice",
        text: "Equipment that connects the region to the outside is left out by default. Tick one box to keep it, together with the outside nodes it ends on and their substations.",
      },
      {
        heading: "Or split the whole model",
        text: "Split by region or by subregion writes each one as a model of its own, in a folder each.",
      },
    ],
    points: [],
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
    title: "Ask an AI assistant about your CGMES model",
    summary:
      "A built-in MCP server connects the AI assistant you already use. It reads the standards freely; before it reads or changes the data of a workspace, CIMlens asks you.",
    lead: "Connect an AI assistant such as Claude and question a model in your own words. It sees your data only if you allow it, and CIMlens asks you once per workspace.",
    sections: [
      {
        heading: "Standards first, your data only on request",
        text: "What an assistant reads goes to whoever runs the AI model behind it. So a connected assistant starts with the CGMES standards, your own profiles and the Studio, and sees nothing of the model you have open.",
      },
      {
        heading: "Asked once per workspace",
        text: "The first time an assistant wants to read or change the data of a workspace, CIMlens asks you in that window and the assistant waits. If you allow it, it can read objects and values, run queries, rule sets and exports, and change the model. If you decline, it gets nothing of that workspace and is told so.",
      },
      {
        heading: "The answer stays with the workspace",
        text: "Your answer is saved with the workspace, so a delivery you declined stays closed while assistants work on your other models. The status bar shows the state for the model in front and is where you change it. For a model without a saved workspace, CIMlens asks again in the next window.",
      },
      {
        heading: "Queries without sharing the data",
        text: "An assistant can write a query even for a model you keep to yourself. Ask \"which lines have no current limit?\" and it looks up the classes in the schema and puts the SPARQL into the Query page. You run it, and the result stays on your screen. The assistant learns only whether the query is well formed.",
        link: { label: "More on queries", href: "/features/query/" },
      },
      {
        heading: "Local, and every change can be undone",
        text: "The MCP server is off until you switch it on, listens on your computer only, and admits only clients with the token from the settings. A change an assistant makes is an edit like your own. It shows under Review Changes and can be undone.",
      },
    ],
    points: [],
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
