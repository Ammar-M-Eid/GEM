Source: https://docs.ogc.org/is/22-045r5/22-045r5.html
Title: OGC IndoorGML 2.0 Part 1 – Conceptual Model
Fetched: 2026-12-09T21:11:09.510Z

Approved

OGC Standard

•

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#license-agreement)

Use of this document is subject to the license agreement at [https://www.ogc.org/license](https://www.ogc.org/license)

Suggested additions, changes and comments on this document are welcome and encouraged. Such suggestions may be submitted using the online change request form on OGC web site: [http://ogc.standardstracker.org/](http://ogc.standardstracker.org/)

Top

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_8d3ac4a3-0c76-4c14-b016-ce4e0419f422)[I.  Abstract](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_e03bef6e-0bca-3db5-0371-34b30ffd65fd)

The OGC IndoorGML Part I – Conceptual Model Standard (this Standard) specifies an UML model for indoor information. Part 2 of the standard specifies technical implementation schemas in GML, SQL and JSON. While there are several standards supporting 3D modelling concepts such as CityGML, KML, IFC, LADM, and IMDF that deal with interiors of buildings from geometric, cartographic, and semantic viewpoints, IndoorGML focuses on modeling indoor spaces and their neighborhood relationships to support indoor location-based services. This document describes the conceptual model (Part 1) of IndoorGML that addresses spaces and networks for indoor navigation.

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_4764063c-0856-4323-8534-01c6c5131fdb)[II.  Keywords](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_829b5816-f5af-4e62-b982-1013a504bea9)

The following are keywords to be used by search engines and document catalogues.

OGCDoc, OGC documents, indoor, navigation, IndoorGML, GML, SQL, JSON

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_1f8dd10a-ee6a-40a6-81e8-a55a90f77686)[III.  Preface](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_ca2c0773-696a-4ed0-b1ea-15027bd1475e)

The goal of the OGC IndoorGML Standard is to represent and support interoperable exchange of geoinformation that is required to build and operate systems that rely on spaces and topological relationships between them such as path computation, sensor coverage, property accessibility, etc. Several standards such as [CityGML (OGC, 2012)](https://docs.ogc.org/is/22-045r5/22-045r5.html#OGC_12-019), and [IFC (ISO,2018)](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_16739-1) have been published to describe 3D geometry and semantics of building features. However, these standards are not readily appropriate to derive spaces and their topological relationships. The [OGC IMDF Community Standard (OGC, 2021)](https://docs.ogc.org/is/22-045r5/22-045r5.html#OGC_20-094) provides a comprehensive model to compute path(s) between features located on a map, but the derived network is application specific. The IndoorGML Standard aims to provide a unified, standardized and flexible approach for indoor spatial information required for space-graph based applications such as indoor navigation.

Part 1 — Conceptual Model Standard of IndoorGML Version 2.0 consists of two components: 1) a core data model to describe topological connectivity and different contexts of indoor space, and 2) a data model for navigation in indoor space. While the core data model, as its name suggests, is the main conceptual model that IndoorGML is built upon, the navigation model extends it to support navigation applications. This allows illustrating the practical strength of the core model as well as how other application extensions could be built around it.

This version of IndoorGML covers geometric and semantic properties of indoor spaces relevant for indoor navigation. These indoor spaces may differ from the spaces described by other standards such as CityGML, Industry Foundation Classes (IFC), Land Administration Domain Model (LADM), and Indoor Mapping Data Format (IMDF). In this respect, IndoorGML is a complementary standard to CityGML, IFC, LADM, and IMDF to support location-based services for indoor navigation.

**OGC Declaration**

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_58bd246a-d61d-4bad-b08b-71a55256e633)[IV.  Security Considerations](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_b99a2bd6-1a97-8f41-0bc0-600ae6df3c97)

No security considerations have been made for this Standard.

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_5313cb66-a865-4448-a589-31f7fc70ec06)[V.  Submitting Organizations](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_18460dec-8d95-487f-a723-67a20025c0f8)

The following organizations submitted this Document to the Open Geospatial Consortium (OGC):

- The University of New South Wales
- Pusan National University
- Ordnance Survey
- University of Seoul
- CityGeometrix
- National Institute of Advanced Industrial Science and Technology

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_085e1903-1e81-4fc0-be5b-6c7475fa9027)[VI.  Submitters](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_855a8213-f25f-d3bb-e606-083aab168cc5)

Questions regarding this submission should be directed to the editor or the submitters:

| Name | Affiliation | Contact |
| --- | --- | --- |
| Sisi Zlatanova | University of New South Wales | s.zlatanova at unsw.edu.au |
| Ki-Joune Li | Pusan National University | lik at pnu.edu |
| Abdoulaye Diakite | CityGeometrix | abdou at citygeometrix.com |
| Jeremy Morley | Ordnance Survey | Jeremy.Morley at os.uk |
| Taehoon Kim | National Institute of Advanced Industrial Science and Technology | kim.taehoon at aist.go.jp |

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_4ad8b0bf-d51c-451e-9152-b278fff48c7c)[1.  Scope](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_dcceb3f7-b89c-dbe8-b78d-7ad83364336c)

The OGC IndoorGML Standard is for the representation and interoperable exchange of indoor navigation network models. IndoorGML 2.0 — Part 1 is a conceptual schema documented using UML and Part 2 is an implementation schema of the Geography Markup Language version 3.2.1.

IndoorGML establishes a common schema for indoor space model and indoor navigation applications. It models topology and semantics of indoor spaces, which are needed for the components of navigation networks and defines a minimum set of generic, unified modelling concepts for indoor environments as follows:

- Spaces and space subdivision contexts;

- Geometric and semantic properties of spaces;

- Types of connectivity between spaces; and

- Navigation networks (logical and metric) and their relationships.


# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_85b4ead8-db10-44dc-9166-387a0fc71ac0)[2.  Conformance](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_8b2e45f8-efb4-368c-818d-f7e3b39d2707)

Conformance targets of IndoorGML 2.0 Part 1 are IndoorGML instance documents. Conformance with this Standard shall be checked whether IndoorGML instance documents achieve the criteria as defined in clause 7 to 9.

In order to conform to IndoorGML requirements and schema document implementations SHALL:

1. Conform to the rules, specifications, and requirements in clauses 7 to 9; and

2. pass all relevant test cases of the Abstract Test Suite (ATS) given in [Annex A](https://docs.ogc.org/is/22-045r5/22-045r5.html#annex_ATS).


The framework, concepts, and methodology for testing, and the criteria to be achieved to claim conformance are specified in the OGC Compliance Testing Policies and Procedures and the OGC Compliance Testing web site [1](https://docs.ogc.org/is/22-045r5/22-045r5.html#fn:_bfeb9efb-1801-46c7-ad58-8eef80818d33).

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_95e7ed10-45fd-4017-8da7-61d9dc4502b9) 3.  Normative references

The following documents are referred to in the text in such a way that some or all of their content constitutes requirements of this document. For dated references, only the edition cited applies. For undated references, the latest edition of the referenced document (including any amendments) applies.

ISO: ISO 8601-1, _Date and time — Representations for information interchange — Part 1: Basic rules_. International Organization for Standardization, Geneva [https://www.iso.org/standard/70907.html](https://www.iso.org/standard/70907.html).

ISO: ISO 19103, _Geographic information — Conceptual schema language_. International Organization for Standardization, Geneva [https://www.iso.org/standard/83454.html](https://www.iso.org/standard/83454.html).

ISO: ISO 19105, _Geographic information — Conformance and testing_. International Organization for Standardization, Geneva [https://www.iso.org/standard/76457.html](https://www.iso.org/standard/76457.html).

ISO: ISO 19107, _Geographic information — Spatial schema_. International Organization for Standardization, Geneva [https://www.iso.org/standard/66175.html](https://www.iso.org/standard/66175.html).

ISO: ISO 19109, _Geographic information — Rules for application schema_. International Organization for Standardization, Geneva [https://www.iso.org/standard/59193.html](https://www.iso.org/standard/59193.html).

ISO: ISO 19111, _Geographic information — Referencing by coordinates_. International Organization for Standardization, Geneva [https://www.iso.org/standard/74039.html](https://www.iso.org/standard/74039.html).

ISO: ISO 19115-1, _Geographic information — Metadata — Part 1: Fundamentals_. International Organization for Standardization, Geneva [https://www.iso.org/standard/53798.html](https://www.iso.org/standard/53798.html).

ISO: ISO 19136-1, _Geographic information — Geography Markup Language (GML) — Part 1: Fundamentals_. International Organization for Standardization, Geneva [https://www.iso.org/standard/75676.html](https://www.iso.org/standard/75676.html).

ISO: ISO/TS 19139-1, _Geographic information — XML schema implementation — Part 1: Encoding rules_. International Organization for Standardization, Geneva [https://www.iso.org/standard/67253.html](https://www.iso.org/standard/67253.html).

Cliff Kottman: OGC 99-108r2, _Topic 8 — Relationships Between Features_. Open Geospatial Consortium (1999). [https://portal.ogc.org/files/?artifact\_id=894](https://portal.ogc.org/files/?artifact_id=894).

Cliff Kottman: OGC 99-110, _Topic 10 — Feature Collections_. Open Geospatial Consortium (1999). [https://portal.ogc.org/files/?artifact\_id=897](https://portal.ogc.org/files/?artifact_id=897).

Clemens Portele: OGC 07-036, _OpenGIS Geography Markup Language (GML) Encoding Standard_. Open Geospatial Consortium (2007). [https://portal.ogc.org/files/?artifact\_id=20509](https://portal.ogc.org/files/?artifact_id=20509).

Cliff Kottman, Carl Reed: OGC 08-126, _Topic 5 — Features_. Open Geospatial Consortium (2009). [https://portal.ogc.org/files/?artifact\_id=29536](https://portal.ogc.org/files/?artifact_id=29536).

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_28b0822f-e39c-4a53-99d5-c719e5040786)[4.  Terms and definitions](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_44644c2e-1381-81e9-7247-535d0ff1aa45)

This document uses the terms defined in [OGC Policy Directive 49](https://portal.ogc.org/public_ogc/directives/directives.php), which is based on the ISO/IEC Directives, Part 2, Rules for the structure and drafting of International Standards. In particular, the word “shall” (not “must”) is the verb form used to indicate a requirement to be strictly followed to conform to this document and OGC documents do not use the equivalent phrases in the ISO/IEC Directives, Part 2.

This document also uses terms defined in the OGC Standard for Modular specifications ( [OGC 08-131r3](https://portal.opengeospatial.org/files/?artifact_id=34762)), also known as the ‘ModSpec’. The definitions of terms such as standard, specification, requirement, and conformance test are provided in the ModSpec.

For the purposes of this document, the following additional terms and definitions apply.

This document uses the terms defined in Sub-clause 5.3 of [\[OGC\_06-121r9\]](https://docs.ogc.org/is/22-045r5/22-045r5.html#OGC_06-121r9), which is based on the ISO/IEC Directives, Part 2, Rules for the structure and drafting of International Standards. In particular, the word “shall” (not “must”) is the verb form used to indicate a requirement to be strictly followed to conform to this standard.

For the purposes of this document, the following additional terms and definitions apply.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_f35c949b-6486-43a1-ac8b-43b3a518fcd3)[4.1. **Indoor Space**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Indoor-Space)

A space within one or multiple buildings.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_f92830d0-fb27-47df-9b7b-3a22152c49e2)[4.2. **Cellular Space**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Cellular-Space)

A cellular space _S_ is a set of identifiable sells _c_ _i_ grouped according to theme _T_ and is noted _S_ _T_ is _S_ _T_ = { _c_ 1, _c_ 2, …, _c_ _n_}

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_d734c761-7861-46fb-a71f-11a91d30d09b)[4.3. **Graph**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Graph)

A graph _G_ ( _V_, _E_) where _V_ is a set of nodes representing cells and _E_ is the set of edges indicating topological relationships.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_9f767a21-4cc6-4c0e-95e4-2123a6587aff)[4.4. **Adjacency Graph**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Adjacency-Graph)

A graph _G_ _adj_ ( _V_, _E_ _adj_) where _V_ is a set of nodes representing cells and _E_ _adj_ is the set of edges indicating the adjacency relationship.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_ba69692e-38bb-475c-b510-7d4327ca09b2)[4.5. **Connectivity Graph**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Connectivity-Graph)

A graph Gcon( _V_, _E_ con) where _V_ is a set of nodes representing cells in indoor space and _E_ _con_ is the set of edges indicating the connectivity relationship.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_1d511e5e-7627-4dcd-96a7-f9025d54e903)[4.6. **Logical Network**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Logical-Network)

A graph _G_ ( _V_, _E_), where node _v_ in _V_ and edge _e_ in _E_ do not contain any geometric properties.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_ef54df47-35fb-45fe-9b8f-18b265c3be0d)[4.7. **Geometric Network**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Geometric-Network)

A graph _G_ ( _V_, _E_) where node _v_ in _V_ and edge _e_ in _E_ contain both geometric properties.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_1f11c213-1b78-40f8-8f4b-57a4c4419245)[4.8. **Multi-Layered Space Model**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#term-Multi-Layered-Space-Model)

A model representing multiple themes of cellular spaces and/or graphs and inter-layer connections between them.

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_d7ef4e92-2e41-4082-9b85-d3a8ce586c13)[5.  Conventions](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_fe076ca7-07b1-a6fb-6db3-e4888a3de85b)

This sections provides details and examples for any conventions used in the document. Examples of conventions are symbols, abbreviations, use of XML schema, or special notes regarding how to read the document.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_ad7a56dd-603a-42cf-b21e-faf6bd308364)[5.1.  Symbols (and abbreviated terms)](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_bcbb3e15-5bdb-67bd-cf80-c5ca6e1120f0)

The following symbols and abbreviated are used in this standard.

Table 1 — Symbols and abbreviated terms

| **Abbreviation** | **Word or Phrase** |
| --- | --- |
| BIM | Building Information Modeling |
| CityGML | City Geographic Markup Language |
| CRS | Coordinate Reference System |
| GML | Geographic Markup Language |
| GPS | Global Positioning Systems |
| IndoorGML | Indoor Geographic Markup Language |
| IFC | Industry Foundation Classes |
| IPS | Indoor Positioning Systems |
| ISO | International Organization for Standardization |
| KML | Keyhole Markup Language |
| LBS | Location-Based Service(s) |
| LOD | Level of Detail |
| MLSM | Multi-Layered Space Model |
| OGC | Open Geospatial Consortium |
| RFID | Radio Frequency IDentifier |
| RTLS | Real-Time Locating Systems |
| UML | Unified Modeling Language |
| XML | eXtended Markup Language |
| 1D | One Dimensional |
| 2D | Two Dimensional |
| 3D | Three Dimensional |

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_06693a3d-54d5-49a2-9c5d-755f305d6178)[5.2.  UML Notation](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_0b450b04-1af3-50ec-598b-5d2eb5d0eb43)

The diagrams that appear in this standard are presented using the Unified Modeling Language (UML) static structure diagram. The UML notations used in this standard are described in the diagram below.

![](<Base64-Image-Removed>)

Figure 1 — UML Notations

In this standard, the following three stereotypes of UML classes are used.

- <<FeatureType>> is a feature as defined in [ISO 19109](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19109). Features are abstractions of real-world phenomena and have an identity.

- <<DataType>> is a set of values that lack identity (independent existence and the possibility of side effects). A DataType is a class with no operations whose primary purpose is to hold the information.

- <<CodeList>> is a flexible enumeration that uses string values for expressing a list of potential values.


In this standard, the following standard data types are used:

- CharacterString – A sequence of characters;

- Boolean – A binary value of either 1 (true) or 0 (false);

- Integer – An integer number; and

- Real – A floating point number.


## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_0ca2071b-48cc-43e9-bdc8-0639dc705dfb)[5.3.  Identifiers](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_031d351b-179b-d8f3-177a-f9d5424c81f9)

The normative provisions in this standard are denoted by the URI

`[http://www.opengis.net/spec/indoorgml/2.0](http://www.opengis.net/spec/indoorgml/2.0)`

All requirements and conformance tests that appear in this document are denoted by partial URIs which are relative to this base.

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_17d50c52-f2cd-4c62-875b-7887da47cacb)[6.  Overview of IndoorGML](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-overview)

The IndoorGML Conceptual Model is designed to support applications developers in providing Location-based services applications. [Figure 2](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-overview-indoorgml) illustrates the place of IndoorGML in an ecosystem of standards, models, and files formats and end-user applications. IndoorGML provides simplified yet standardized notations for indoor spaces and networks, which can be used in different application contexts such as navigation, monitoring, asset and property management. IndoorGML can be linked to and derived from any geometric model that a building owner may have (floor plans, CAD models, BIM models, laser scans, measurements). The semantics notations of IndoorGML are generic and therefore support protecting some sensitive building information.

![](<Base64-Image-Removed>)

Figure 2 — IndoorGML in the overall application development ecosystem

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_82067040-7b17-4eac-b878-1638dbe00efa)[6.1.  Motivation for developing the IndoorGML Standard](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-motivation)

Indoor environments differ from outdoor in many aspects. Indoor spaces have fewer structures, lanes, and directions to move. They are multi-levelled and reachable via different vertical connectors such as stairs, elevators, escalators, and ramps. They have large number of obstacles such as furniture columns, fences, decorations. Indoor spaces are enclosed and accessible via different types of openings (normal doors, emergency doors, sliding doors, one-way doors, portals). The height of the indoor spaces might vary to such an extent that some spaces are not accessible for certain type of users. This has led to the existence of a variety of approaches for modelling indoor environments and providing services. Therefore, well-known concepts, data models, and standards need to be refined and unified to reflect specifics of indoor environments.

In general, indoor spatial information can be classified into two large categories as follows:

- Architectural components (walls, stairs, slabs) and interior facilities (furniture); and

- Cavities (rooms and corridors) or virtual subdivision (sensors coverage and legal spaces).


Building and facility management applications require mostly information from the first category. Indoor location-based services (LBS), indoor route analysis or indoor geo-tagging services require mostly information from the second category.

The IndoorGML Standard is intended to provide a unified modelling approach that is necessary to support indoor applications using information from those two categories. The leading concepts in the IndoorGML Conceptual Model are the Indoor spaces and the topological relationships between them ( [Clause 7.1](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-space)), which are grounded in the Poincaré duality. The space notations are kept as generic as possible to reflect the variety and complexity of indoor environments. The entire indoor environment — objects and spaces — constitutes the Cellular space ( [Clause 7.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-cellularspace)). Cells have properties, one of which is their geometry. The cell units can be subdivided or aggregated ( [Clause 7.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-cellularspace)). The Cell Spaces are the basis for deriving an adjacency/connectivity/accessibility network ( [Clause 7.3](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-poincareduality)). Cell Spaces of the same characteristics are non-overlapping and form a thematic layer ( [Clause 7.6](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-thematiclayers)). For example, architectural components (walls, slabs, stairs) and the corresponding cavities (rooms, corridors) form a Topographic thematic layer.

IndoorGML 2.0 follows a model-driven approach. All concepts are organized in a UML class diagram ( [Clause 8](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-data-model)), from which the implementation schemas for GML are provided ( [Annex A](https://docs.ogc.org/is/22-045r5/22-045r5.html#annex_ATS)).

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_fee9d6bf-213a-464d-8706-236bf32b73b5)[6.2.  Modularization](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-modularisation)

Following the [OGC ModSpec guidance (OGC, 2009)](https://docs.ogc.org/is/22-045r5/22-045r5.html#OGC_08-131r3), IndoorGML Part 1 – Conceptual Model is organized into a Core module and Extension modules that have one or more mandatory dependencies on the Core (see [Figure 3](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-modular)). The IndoorGML Core module defines generic aspects of Primal-Dual spaces (see below) and each extension module introduces thematic semantics for a specific application. IndoorGML 2.0 Part 1 contains one extension named _Navigation_. IndoorGML 2.0 Part 2 provides the implementation of IndoorGML 2.0 Part 1 Conceptual model in GML, JSON, and SQL.

The dependency relationships among IndoorGML’s modules are illustrated in [Figure 3](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-modular). Each module is represented by a package in UML. The package name corresponds to the module name. A dash arrow in the figure indicates that the schema at the tail of the arrow depends upon the schema at the head of the arrow. In the following sections the modules are described in detail.

<<ApplicationSchema>>IndoorGML Core<<Leaf>>ExtensionX<<Leaf>>Navigation<<Leaf>>…<<Schema>>SQL<<XSDschema>>GML<<Schema>>JSONIndoorGML modules

Figure 3 — Modular organization of IndoorGML

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_02e1368e-eeb7-42ea-b4c5-1697e891815b)[7.  General Concepts of IndoorGML](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-general-concepts)

IndoorGML is a space-centred standard. As such, it focuses on the three main types of information of spaces (2D or 3D): geometry, topology, and semantic. To define the space and its suitable properties under the consideration of those three types of information, the Standard relies on the following concepts:

- Cellular space,

- Poincaré Duality,

- Semantic extension, and

- Thematic layering.


The cellular space provides the geometric description of an IndoorGML model. The Poincaré duality describes the topological relations such as adjacency and connectivity between the spaces. Together, they form the key concept of the Primal-Dual model that defines the core part of the IndoorGML Conceptual Model. The semantic extension mechanism, as the name suggests, supports adding more details to the basic semantics of the core module. Thematic layering mechanism supports organizing an IndoorGML model as a collection of layers with different themes. Those concepts are elaborated in the following subsections.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_d214a68e-9a78-42ef-9825-eb5e99c8cd2b)[7.1.  Space](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-space)

The notion of space is widely explored in spatial science and urban applications in general ( [Zlatanova, et al., 2020](https://docs.ogc.org/is/22-045r5/22-045r5.html#zlatanova2020spaces)). Among the diverse definitions that can be found in dictionaries and related literature, one definition of the space encapsulates most of the concepts attached it:

“ _Space is either unlimited expanse or an empty area usually bounded in some way between things (e.g., the architect left space in front of the building) or an area reserved for some particular purpose (e.g., the laboratory’s floor space)”_ ( [Princeton University, 2010](https://docs.ogc.org/is/22-045r5/22-045r5.html#wordnet)).

That definition acknowledges three main aspects of the space:

1. its ability to expand infinitely,

2. its intuition to be generally empty and eventually bounded (particularly in the built environment), and

3. its functional property.


In IndoorGML, the space is characterized by all those properties, except that an IndoorGML space is not necessarily empty. Depending on the IndoorGML extension (indoor navigation, sensors coverage, ownership, etc.) spaces can be empty, non-empty or partially empty.

Indoor space is commonly perceived as a space within a building. It incorporates architectural components such as walls, slabs, and doors, and furniture such as chairs, tables, desks, and the remaining empty spaces as in rooms, corridors, halls, etc. IndoorGML 2.0 Conceptual Model focuses on the empty spaces where objects can be located, and activities can be hosted for indoor navigation or LBS. Consequently, the relationships between spaces are of critical importance.

Spaces in the built environment are not always sharply distinguishable. Many spaces cannot be strictly categorized as indoor or outdoor, but rather as semi-spaces often linking indoor and outdoor environments ( [Yan, Diakité, Zlatanova, 2019](https://docs.ogc.org/is/22-045r5/22-045r5.html#yan2019generic); [Zlatanova, et al., 2020](https://docs.ogc.org/is/22-045r5/22-045r5.html#zlatanova2020spaces)). For example, an inner court, a veranda, a balcony, or an open bridge can belong to a building, without being entirely enclosed within the shell of the building. Nevertheless, for a matter of completeness, the IndoorGML Conceptual Model can account for all types of space within the built environment, if they can be represented with the IndoorGML Cellular space concept (below).

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_95dec28c-d3cb-48b9-a5a3-a68e5fd61c40)[7.2.  Cellular space](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-cellularspace)

A _cellular space_ is a set of _cells_ (or _CellSpaces_) defined as the smallest organizational or structural unit ( [Princeton University, 2010](https://docs.ogc.org/is/22-045r5/22-045r5.html#wordnet)) and grouped according to thematic criteria (e.g. topographic space, sensor coverage space, etc.). A cellular space _S_ of thematic layer _T_, noted _S_ _T_ is defined as follows:

_S_ _T_= { _c_ 1, _c_ 2, …, _c_ _n_}

where _c_ _i_ is _i_ th cell. Every cell in a cellular space can have the following properties:

- a unique identifier;

- a name (e.g., a room number); and

- a geometry (e.g., solids in 3D or surfaces in 2D)


[Figure 4](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space) illustrates a cellular space consisting of cells, which represent rooms, corridors, doors and windows in a building.

![](<Base64-Image-Removed>)

Figure 4 — A building (a) and the corresponding cellular space, containing all empty cells (b) and corresponding cells of a room, a corridor and their openings (c).

Within a cellular space, only the adjacency relationship is allowed between cells: No overlap may occur. Overlapping cells must be organized in a new cellular space. A cellular space may be incomplete coverage: There can be gaps between cells ( [Figure 5](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-2)).

![](<Base64-Image-Removed>)

Figure 5 — Cellular space containing disconnected cells, i.e., all offices in a university building ( [Allatas et al., 2017](https://docs.ogc.org/is/22-045r5/22-045r5.html#alattas2017supporting))

In the IndoorGML Conceptual Model, a cellular space can be subdivided into smaller cells or aggregated into larger ones. Those operations detailed in [Clause 7.2.3](https://docs.ogc.org/is/22-045r5/22-045r5.html#subsection-subdivision) allow for both a tailored geometric granularity and functional specification of spaces.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#7-2-1-%C2%A0-geometry)[7.2.1.  Geometry](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-geometry)

Every cell defining an item in indoor space owns a shape, size, and location that can be collected and modeled. Cell can represent physical features such a room, door, wall, or virtual spaces such as legal rights and access or sensors coverages. Depending on the application, the geometry of a cell can be simplified and generalized into a polygon or rectangle. Such an approach can be applied when considering highly irregular shapes such as furniture. Geometric information can be included in an IndoorGML implementation instance either directly or via an external link. Geometry of cells can be omitted as well.

Cell geometry is defined in 2-dimensional or 3-dimensional Euclidean space and provides the means for the quantitative description of the spatial characteristics of cell. Metrics are defined as in ( [Morris, 2019](https://docs.ogc.org/is/22-045r5/22-045r5.html#topologywithouttears)). In the IndoorGML Conceptual Model, cells are modeled as features and conform with requirements as specified in ISO 19107 (Spatial Schema) ( [ISO, 2019](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19107)). ISO 19107 provides conceptual schemas to describe and model real world objects as features.

![](<Base64-Image-Removed>)

Figure 6 — Three options to represent geometry in IndoorGML

As illustrated in [Figure 6](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-geometry), there are three options for representing geometry of a cell in indoor space.

1. Geometry in IndoorGML (Option 1): Geometric representation of a cell may be included within an IndoorGML document. As defined in ISO 19107 this is a GM\_Solid in 3D space and GM\_Surface in 2D space. Note that solid with holes or surface with holes are allowed in this standard.

2. External Reference (Option 2): Instead of explicit representation of geometry, an IndoorGML document can only contain external links to objects defined in data sets is some encoding/format such as IFC or CityGML, where the referenced objects in external data set include geometric information. Then there must be 1:1 or _n_:1 mapping from cells in IndoorGML to these corresponding objects in other datasets.

3. No Geometry (Option 3): No geometric information is included in IndoorGML. This means that the shape, extent and location are unknown. The cell is defined by its identifier.


Note that Option 2 can always be used in combination with the other options. When Option 1 is used, three fundamental operations can be applied to cell spaces: subdivision, aggregation, and selection.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#7-2-2-%C2%A0-topology)[7.2.2.  Topology](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-topology)

Beside the geometry of a cellular space, cells can be represented in a topological model, which specifies the relationships between points, lines, polygons, and solids constructing the geometry ( [Gröger and George, 2012](https://docs.ogc.org/is/22-045r5/22-045r5.html#gerhard2012geometry)). Such topological models are dedicated to representing spatial relationships. As such, their shape and size are not described ( [Egenhofer et al., 1989](https://docs.ogc.org/is/22-045r5/22-045r5.html#egenhofer1989formal)). This is to say, geometric predicates such as volumes, areas, distances cannot be computed. As mentioned above, IndoorGML deals only with cells in 3D and 2D space, which are defined as solids or polygons. Consequently, the topological model contains only 3D and 2D objects in 3D cellular space and 2D and 1D objects in 2D cellular space. More information about topology of cells can be found in [Clause 8.1.3](https://docs.ogc.org/is/22-045r5/22-045r5.html#subsection-primalspacelayer).

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#7-2-3-%C2%A0-subdivision-aggregation-and-selection)[7.2.3.  Subdivision, aggregation, and selection](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-subdivision)

The indoor environment is complex and indoor spaces often have hierarchical structures. For several indoor applications, a careful decomposition of an indoor space is required to reflect these hierarchical structures. To support the representation of such configurations, the subdivision, aggregation, and selection processes on the CellSpaces can be applied.

![](<Base64-Image-Removed>)

Figure 7 — (a) A furnished indoor space. (b) Subdivision of the indoor space into two separate rooms with exclusion of furnishing elements’ spaces. (c) Selection of specific CellSpaces (green) suitable for walking and rolling. (d) CellSpaces (green) suitable for flying.

As illustrated in [Figure 7](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-subdivision-and-aggregation), the subdivision is performed by splitting the original cells into several subspaces, according to the function of cell. For example, in [Figure 7](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-subdivision-and-aggregation)(b), the indoor space is subdivided into several cells according to their functions (e.g., as in [Figure 7](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-subdivision-and-aggregation)(a)) into a kitchen and a living room, as well as discriminating the spaces physically occupied by items. The subdivision process could be based on any application-based criteria and all resulting subspaces are CellSpaces of a cellular space. For navigation applications, subdivisions may be required due to:

- Geometry simplification such as working with spaces that have only convex shapes;

- Increase of granularity such as in for improving the localisation of people and items;

- Need to identify specific functional/perception spaces such as waiting or smoking areas; and

- Defining free spaces such as spaces free of obstacles.


The aggregation process is the reverse of the subdivision process. An aggregation process results in subspaces being merged instead of being split. Therefore, the merging of all subspaces shown in [Figure 7](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-subdivision-and-aggregation)(a) allows retrieving the original cell spaces. Similarly, any new cell resulting from this process is a CellSpace of a cellular space. For the purpose of indoor navigation, aggregation may be required when:

- There are CellSpaces of no interest for an application, such as individual toilets or service areas in a building; and

- There are CellSpaces, which are not accessible for specific users, such as restricted areas at hospitals and airports.


Finally, it is possible to discriminate CellSpaces of interest from the rest. [Figure 7](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-subdivision-and-aggregation) © and (d) illustrate a scenario where only CellSpaces that can support certain type of locomotion modes are considered in the cellular space (see the green CellSpaces). The selection of spaces for indoor navigation applications can take place for many different reasons:

- To reduce the overall number of spaces such as selecting only empty spaces, such as rooms and corridors and avoid non-empty spaces such as walls, slabs, or too crowded areas;

- To eliminate spaces, which will not be used for a specific user such as selecting only common spaces for someone visiting a public building; and

- Eliminating spaces of danger such as in emergency cases, select only spaces which are still safe for users to be in.


## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_9c388a21-597c-4e47-8b58-c922ca39ad42)[7.3.  Poincaré Duality](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-poincareduality)

Topological relations between cells are crucial in the IndoorGML model. They allow establishing links between cells in the same or different thematic layers. This is critical information for several applications such as navigation, which relies on connectivity networks. As mentioned above, a topological model of cellular space is partial and represents only relations between cells and their boundaries. The Poincaré duality ( [Munkres, 1984](https://docs.ogc.org/is/22-045r5/22-045r5.html#munkres1984lements)) is further employed to explicitly describe the relationships between the cells. The Poincaré duality provides a theoretical background for mapping cellular space to a graph or network to represent allowed topological relationships. It simplifies the complex spatial relationships, which may occur in a 3D topological model ( [Lee, 2004](https://docs.ogc.org/is/22-045r5/22-045r5.html#lee2004spatial)).

The Poincaré duality refers to two spaces: Primal Space and Dual Space. A _k_-dimensional object in _N_-dimensional Primal Space is mapped to ( _N_-k) dimensional object in Dual Space. Thus, solid 3D objects in 3D Primal space, such as rooms within a building, are mapped to nodes (0D object) in dual space. A 2D surface shared by two 3D objects is transformed into an edge (1D) linking the two nodes in Dual space. The nodes and edges in Dual space form an adjacency graph. The nodes and the edges in Dual space represent abstractions of cells and their adjacency relationships in Primal space.

![](<Base64-Image-Removed>)

Figure 8 — Principles of Poincaré duality. 3D Primal space case (a) and 2D case (b). (Mathematical definition of Poincaré duality in ( [Munkres, 1984](https://docs.ogc.org/is/22-045r5/22-045r5.html#munkres1984lements)))

[Figure 8](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-poincare-duality) illustrates this duality transformation for the case where the primal space is 3D (a) and 2D (b) respectively. Note that the transformations from 1D object (curve) or 0D object (point) in 3D Primal space are not included in the IndoorGML model since they are not considered as cells in most applications. However, the transformation may be applied to 1D or 0D objects of 3D primal space in a similar way if it is required. Then the adjacency graph _G_ _adj_ is defined as follows:

_G_ _adj_ = ( _V_, _E_ _adj_)

where _V_ and _E_ _adj_ are sets of nodes and edges in dual space mapped from cells and surfaces in 3D primal space, respectively. The connectivity graph _G_ _con_ is a subset of the adjacency graph and represents only adjacency that make the spaces connected. For navigation cases connectivity between spaces (i.e. room) is provided via the notion of doors between the rooms. Connectivity graph is defined as:

_G_ _con_ = ( _V_, _E_ _con_)

where _V_ and _E_ _con_ are sets of nodes and edges in dual space mapped from cells and surfaces in 3D primal space, respectively. [Figure 9](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-poincare-duality-2) illustrates cellular space and its connectivity graph.

![](<Base64-Image-Removed>)

Figure 9 — Poincaré duality on 3D cells of a building (a); Corresponding adjacency graph in the dual space (b); Combined primal and dual space view (c).

The adjacency graph can be represented as a _logical network_ or _geometric network_. While the logical network represents only the relationships between the cells, the geometric network holds geometry for nodes and edges.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_f0a70f14-509b-4dd7-94b5-1dd95d2905a7)[7.4.  Structured space model](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-structuredspacemodel)

The Primal and Dual spaces and the Euclidean and Topological spaces are interlinked in a Structured Space Model as illustrated in [Figure 10](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-structured-space). The Primal space refers to either Euclidean or Topological space and the Dual space refers to either the Geometric network or the Logical network. Geometry of Cellular Space and Geometric Network are embedded in the Euclidean space, while Topology of Cellular Space and Logical Network are defined in the Topological space. IndoorGML supports the Primal and Dual models in the Euclidean space and the Logical Network in the Topological space. As mentioned above, the Geometry for Cellular space is not compulsory, as the cellular space can be identified. An IndoorGML encoding is valid with at least one of the Primal spaces. See examples in [Clause 9](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-datadictionary).

The Euclidean space (Geometry) is estimated to be the most useful for applications such as navigation and LBS. An IndoorGML encoding may then contain both Geometry and Geometry Network, or only Geometry, or only Geometric Network. Other types of applications, such as dealing with ownership or sensor coverage, may be better supporter by an IndoorGML encoding containing Geometry and Logical Network or Topology and Logical Network.

![](<Base64-Image-Removed>)

Figure 10 — Structured space model: mapping between Euclidean and Topological spaces, and Primal and Dual Spaces

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_7fa0f6e9-c224-4380-918d-f246062d7690)[7.5.  Semantics](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-semantics)

The IndoorGML model contains the semantic for the Primal and Dual spaces of the core module. The semantics of the core model are generic for all applications. It specifies only some characteristics such as name, level, and Point of Interest (PoI). If no extension module is involved, the cells carry the semantics of the core module only.

Further semantic specifications are provided via the Extension modules as explained in [Clause 8.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-indoorgml-navigation). Every cell is further classified according to the semantics introduced by the extension module. The IndoorGML 2.0 Model defines semantics for Indoor navigation that are provided within the Navigation extension module. The semantics, defined in the Navigation extension module, are intended for two purposes to: 1) provide a classification of a cell, and 2) determine adjacency relationships that ensure connectivity between cells. Semantics thus supports defining cells that are important for navigation. Thus, a cell can be classified as navigable (room, corridor, hall), non-navigable (wall, slab, furniture), opening (door, window), etc. (see [Clause 8.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-indoorgml-navigation)). The subdivision and classification of Cellular space relies on the architectural layout of a building.

While this may be enough for some cases based on connectivity graph analysis, it can rapidly be limiting for more specialized applications such as sensor managements, legal aspects, or security. These latter applications require advanced, specific semantic needs to be associated to the geometric and topological elements. Examples can be a Legal Extension module, in which a cell might be classified as ‘ownership’, ‘restriction’, ‘responsibility’ etc. or a Security extension module that may offer semantics that would indicate ‘check-in’, ‘boarding’, ‘crew entrance’, etc.

The semantic extension mechanism enables adding more semantic on primal or dual spaces, as long as they follow the modularization principle. Cells can be organized in a hierarchical structure according to their semantics, corresponding properties, and semantic interrelations (specialization and generalization). For example, ‘room’ is a specialization of ‘navigable cell’ and ‘non-navigable cell’ is a generalization of ‘walls’ and ‘obstacles’. Cells created for one space representation may be aggregated or subdivided for the purpose of another one. More details about the Navigation extension module are given in [Clause 8.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-indoorgml-navigation).

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_4ed7d58f-6ae9-4a3b-b157-452d86c4cf58)[7.6.  Thematic layers](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-thematiclayers)

A single indoor environment can be organized in many kinds of cellular spaces with distinct subdivision and semantic specifications.
Within each Extension module, it is possible to have many different subdivisions and each cellular space is targeted towards specific applications and needs.
A cellular space with a specific semantics and/or geometric subdivision, aiming to reflect a group of application can be organized in a _Thematic Layer_.
Thematic layers can be defined using the Extension modules and/or Core module.
Thematic layers making use of the semantics of Core module only, can be derived applying the principles of space partitioning, such as subdivision, aggregation, and selection.
Examples of such thematic layers are subdivision according to Wi-Fi or RFID coverage (see example below) [1](https://docs.ogc.org/is/22-045r5/22-045r5.html#fn:_bfeb9efb-1801-46c7-ad58-8eef80818d33).
The Navigation extension module provides additional notions for navigability and connectivity.
Therefore, thematic layers that rely of these properties should include the Navigation extension module.
Navigation-based themes can be defined using a particular space partitioning with respect to:

- Tasks: visitor, staff, facility manager, emergency responder (see [Figure 11](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-visitor));

- User characteristics: age, gender; and

- Mode: walking, driving, flying (see [Figure 7](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-subdivision-and-aggregation) © and (d)).


IndoorGML 2.0 is organized as a collection of interconnected layers representing different themes of the same physical space. [Figure 11](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-visitor) represents a thematic layer ‘Visitors’, which contains all cells, which are accessible to visitors in a university facility ( [Alattas et al., 2017](https://docs.ogc.org/is/22-045r5/22-045r5.html#alattas2017supporting)). Similarly, cellular spaces can be created for students or facility management. All spaces use the semantics of the Navigation extension module, but a selection of spaces is made according to the user tasks. Similarly, cellular spaces from different extension modules can be organized into thematic layers.

![](<Base64-Image-Removed>)

Figure 11 — Cellular space for visitors ( [Alattas et al., 2017](https://docs.ogc.org/is/22-045r5/22-045r5.html#alattas2017supporting))

In [Figure 12](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-same-physical), a physical indoor space named Topographic layer is organized according to the Navigation extension module. In addition, two thematic layers called Wi-Fi and RFID are specified, which rely on the semantics of the core model only. The Topographic layer, created under the Navigation extension module, follows the architectural layout of a building, and is composed of rooms, corridors, and stairs. Wi-Fi and RFID cells follow the outlines of the corresponding sensor coverages. The three cellular spaces, although related to subdivision approaches, each form a thematic layer. These three thematic layers may be appropriate for an application that provides tracking and navigation.

Following the modularization mechanisms, every layer in IndoorGML contains the core module, which is composed of Primal space and Dual space. A valid thematic layer should contain at least one of the four space representations: Geometry, Topology, Geometric network, or Logical network.

Primal Space

Figure 12 — Three different cellular spaces for the same physical space.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#7-6-1-%C2%A0-multiple-layered-space-representation)[7.6.1.  Multiple-Layered Space representation](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-multiplelayeredspace)

The IndoorGML model provides mechanisms for maintaining and linking multiple Thematic layers for the same indoor environment. [Figure 13](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-corresponding-primal-dual-space) represents the three thematic layers discussed above.

![](<Base64-Image-Removed>)

Figure 13 — Corresponding Primal and Dual spaces of different thematic layers.

This representation method with multiple cellular space layers is called _Multiple Layered Space Representation_ (MLS Representation). The MLS representation is useful for many purposes. For example, representing the hierarchical structure of indoor space, where each floor level is a single space layer. Another application example is indoor tracking using presence sensors, such as RFID, as shown in [Figure 12](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-same-physical). Given an indoor space represented as a Topographic layer and RFID sensor coverage layer respectively, the movement of a mobile object can be deduced using a RFID tag by the sequence of RFID coverage cells and corresponding inter-layer space edges.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#7-6-2-%C2%A0-inter-layer-relations)[7.6.2.  Inter-Layer Relations](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-interlayerrelation)

To handle the interaction between several layers, it is necessary to represent the relationships between them. IndoorGML does this through the Inter-Layer connection which describes the spatial relationships (topology) between two layers. Unlike the topological relationships between cells of a same layer which are ruled by the Poincaré Duality (adjacency only), the inter-layer relations are ruled by the 9-intersection model ( [Egenhofer, 1989](https://docs.ogc.org/is/22-045r5/22-045r5.html#egenhofer1989formal)). IndoorGML 2.0 concentrates on six relationships: _contains, within, covers, coveredBy, overlaps_ and _equals_ between cells in the Primal space and nodes in Dual space.

As illustrated in [Figure 13](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-corresponding-primal-dual-space), there are three space layers. Each layer has its own Primal and Dual space representation. Following the same indoor tracking example, [Figure 14](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-inter-layer) illustrates the inter-layer relations between the dual spaces of the layers in [Figure 12](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-same-physical). In a topographic layer, the nodes represent the possible states of a navigating object and correspond to cells with volumetric extent in primal space (e.g., rooms). The edges represent state transitions, i.e., the movement of an object from one space to another. They correspond to connectivity relations between the cells in primal space (e.g., adjacent rooms connected by a door). In the sensor space, the graph has a slightly different structure. The nodes represent again the cells (e.g., the entire coverage space of a Wi-Fi transmitter); the edges represent the transition from one space to another based on the neighboring Wi-Fi coverage spaces. Since the layers cover the same real-world space, the separated dual graphs can be combined into a multi-layered graph.

![](<Base64-Image-Removed>)

Figure 14 — Inter-Layer relations between three different layers of a same environment.

[Figure 14](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-inter-layer) illustrates relationships in the Dual space between the three Primal spaces given in [Figure 13](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-corresponding-primal-dual-space): Topographic and two sensors’ spaces Wi-Fi and RFID. A novelty in the IndoorGML 2.0 model is the possibility of representing an inter-layer connection between two primal spaces. This is illustrated in [Figure 15](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-inter-layer-2) where the inter-layer mechanism is used to represent a furnished room with a combination of two layers: One describing solely the cells of the room and openings ( [Figure 15](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-inter-layer-2)(b)) and one describing the furniture CellSpaces ( [Figure 15](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-inter-layer-2) ©). The relationship between the two layers can be qualified as a containment (layer 1 _contains_ layer 2, or layer 2 is _within_ layer 1). This supports describing complex scenes while respecting the non-overlapping constraint of Poincare duality.

![](<Base64-Image-Removed>)

Figure 15 — Inter-layer connection between two primal spaces. (a) furnished room. (b) cells of the room and door only. (c) cells of furnishing elements only represented by minmax boxes.

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_3946a990-1da3-41cd-8051-caae0fef1ea4)[8.  Data Model](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-data-model)

This section presents the IndoorGML conceptual data model as UML class diagrams.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_ebd4f4d5-6247-434d-87b5-5e9e4766a3d0)[8.1.  IndoorGML Core Module](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-indoorgml-core)

The core module is composed of three main parts:

- The primal space which describes the cellular space (see [Clause 7.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-cellularspace));

- The dual space which carries the network information (see [Clause 7.3](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-poincareduality)); and

- The inter-layer connection which makes the link between thematic layers (see [Clause 7.6.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#subsection-interlayerrelation)).


In [Figure 16](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-core-module), the UML diagram illustrates all the classes associated with those three parts. In the following, the classes are introduced and the data types that they invoke in their properties are detailed.

![](<Base64-Image-Removed>)

Figure 16 — UML diagram of the Core module.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-1-%C2%A0-cellspace)[8.1.1.  CellSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-cellspace)

CellSpace is a core module class for representing the indoor environment in terms of cellular space. CellSpace is a mandatory class to have a valid IndoorGML2.0 encoding. It contains the following properties ( [Figure 17](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-cellspace)):

- _cellSpaceGeom (CellSpaceGeometryType)_

- _cellSpaceName (CharacterString)_

- _externalReference (ExternalReferenceType)_

- _level (CharacterString)_

- _PoI (Boolean)_


![](<Base64-Image-Removed>)

Figure 17 — CellSpace and its related classes: PrimalSpaceLayer, CellBoundary, Node and InterLayerConnection

The _cellSpaceGeom_ property carries an instance of type _CellSpaceGeometryType_ for the description of geometric representations of space. A _CellSpaceGeometryType_ is a geometry class type with two possible properties: _Geometry3D_ or _Geometry2D_. They provide the 3D and 2D description of a CellSpace instance. The _Geometry3D_ property describes a representation of type solid, similar to the _GM\_Solid_ ( [ISO 19107](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19107)) type. It is the default type for describing a 3D CellSpace as one single valid entity. The _Geometry2D_ property describes a representation of type surface, similar to the _GM\_Surface_ type. This property describes a CellSpace in 2D as one single surface (in the case of a 2D IndoorGML model). The geometry should be valid according to the ISO 19107 Standard terms. If a CellSpace cannot meet those requirements, e.g., be valid 2D or 3D geometry, the option to describe its geometry as a set of CellBoundary entities can be considered. The CellSpace can be defined without geometry as well.

The property _externalReference_ is used for the reference of an object to its corresponding object in an external data set. A CellSpace also carries a _level_ information, which can be left empty when it cannot be clearly identified. For example, this is the case for a CellSpace that aggregates several cells spanning across multiple stories. The value of _level_ is given as a string rather than an integer because it is sometime given as plain text “M” for mezzanine floor and “RC” for ground floor. A newly introduced property in IndoorGML 2 is _cellSpaceName_. The purpose is to record the name given to a space according to any internal convention (e.g., MR.403 for meeting room 3 at level 4, or coverage of Wi-Fi 234). This is a common practice for large buildings and this property helps simplify space queries for applications. Another new property _PoI_ is introduced to allow CellSpace elements to be flagged as Point of Interest for LBS applications. The property is a simple Boolean allowing the implementation of special considerations for flagged cells.

Note that apart from the _PoI_ property, all applicable properties of a CellSpace can be null. For example, a network only IndoorGML model would not need a cellular space with explicit geometric description. However, CellSpace instances should always be described in an IndoorGML model (even without geometry property) as they may carry all the important information related to the primal space that other features from the dual space or other layers may need. For example, a node can be identified as a _PoI_ or associated with a _cellSpaceName_ thanks to the property of its primal space.

In terms of relationships, a CellSpace instance can describe relationship with multiple CellBoundary entities, which represent its surrounding boundaries partially or fully through the _boundedBy_ association. For example, the choice can be made to store only boundaries which are important for the Dual Graph (e.g., boundaries that reflect adjacency between CellSpaces). In the case where a CellSpace does not carry the geometry of type Solid and uses a boundary-based representation instead, then all boundaries might be needed (to derive the geometry of the nodes or for visualization). Finally, with the _duality_ association, a CellSpace can describe a reference to one Node instance corresponding to its representation in the dual space.

CellSpace instances are aggregated in a PrimalSpaceLayer according to a specific theme as explained in [Clause 7.6](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-thematiclayers). For the case of multiple PrimalSpaceLayers, the class InterLayerConnection establishes the link between the depended CellSpace instances.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-2-%C2%A0-cellboundary)[8.1.2.  CellBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-cellboundary)

CellBoundary is a core module class that describes the boundary of each cell in a cellular space ( [Figure 18](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-cellboundary)). Unlike CellSpace, CellBoundary is not a compulsory class. It is only required when Edge instances exist in the model. CellBoundary contains the following properties:

- _cellBoundaryGeom (CellBoundaryGeometryType)_

- _externalReference (ExternalReferenceType)_

- _isVirtual (Boolean)_


![](<Base64-Image-Removed>)

Figure 18 — CellBoundary and its related classed: PrimalSpaceLayer, CellSpace and Edge

The _cellBoundaryGeom_ geometry property of the CellBoundary carries the geometry (of type _CellBoundaryGeometryType_) which is generally described by a surface in 3D or a curve in 2D. A _CellBoundaryGeometryType_ is a geometry class type similar to the _CellSpaceGeometryType_, with two possible properties: _Geometry2D_ and _Geometry1D_. The _Geometry2D_ property is the same as that of _CellSpaceGeometryType_. Note, in this context, _cellBoundaryGeom_ is embedded in 3D, i.e., has 3D coordinates and represents a part of the boundary of a CellSpace. The _Geometry1D_ property describes a representation of type curve, _GM\_Curve_ type. Note, this property is intended for describing a CellBoundary in 2D as one single line/curve and has 2D coordinates. This is an adequate representation of _cellBoundaryGeom_ based on 2D floor plans. _cellBoundaryGeom_ is not required (e.g., when CellBoundary simply indicates a virtual boundary).

The property _externalReference_ is used for the reference of a geometric object to its corresponding object in an external data set and can be given by the url of the file containing the geometry. The _isVirtual_ property is a Boolean value used to indicate whether a CellBoundary corresponds to a virtual surface (true) or a physical one (false), which should be the default value. Virtual boundaries are common in 3D indoor models, mainly when a space subdivision is applied.

Additionally, a CellBoundary can be linked to one Edge instance via the _duality_ association, which corresponds to its dual representation. Unlike CellSpace, CellBoundary is not a mandatory instance in an IndoorGML data. In the case where there are CellSpace entities but no CellBoundary, the network may be derived from the cells using geometric operations.

In the case where there are CellBoundary entities provided without geometric properties in the model, only logical networks can be safely derived between two CellSpace entities sharing any of those CellBoundary. Therefore, providing geometric networks involves similar issues described previously. A final scenario may see an IndoorGML data with geometry information only with CellBoundary instances but not for CellSpace. That case is likely to happen if a solid geometry cannot be provided for a CellSpace, and a set of surface boundaries are provided with no guarantee of closure. In that case the generation of a Node for a CellSpace should be completed from CellBoundary instances, while guaranteeing its position inside the described space.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-3-%C2%A0-primalspacelayer)[8.1.3.  PrimalSpaceLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-primalspacelayer)

PrimalSpaceLayer is a core module class representing the primal cellular spaces of a given thematic layer ( [Figure 19](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-primalspacelayer)). It aggregates CellSpace and CellBoundary (which are directly associated with their corresponding geometry properties) to represent spatial objects in primal space. The PrimalSpaceLayer class has the following properties:

- _creationDate (DateTime)_

- _terminationDate (DateTime)_


![](<Base64-Image-Removed>)

Figure 19 — PrimalSpaceLayer and its related classes: CellSpace, CellBoundary and Thematic Layer

Both _creationDate_ and _terminationDate_ properties can be used to describe the chronology of the layer. A PrimalSpaceLayer instance also provides references to its CellSpace and CellBoundary entities through the _cellSpaceMember_ and _cellBoundaryMember_ elements.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-4-%C2%A0-node)[8.1.4.  Node](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-node)

Node is a core module class for representing a node in dual space ( [Figure 20](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-node)). It has one property:

- _geometry (GM\_Point)_


![](<Base64-Image-Removed>)

Figure 20 — Node and its related classes: CellSpace, Edge, DualSpaceLayer and InterLayerConnection

The value of _geometry_ corresponds to a 2D or 3D Point in the IndoorGML model, but its cardinality can be 0 (no geometry provided) or 1. Because a Node is always the dual space abstraction of a primal space cell, a Node always has an association with its corresponding CellSpace (e.g., room, door, sensor coverage, etc.) through the _duality_ association. This way, a Node can always access the information related to the cell it is representing (e.g., geometry, semantic, etc.). Note that the associated CellSpace may not carry any information as well, except the functional information for the specific cellular space. Additionally, a Node is also associated with at least one Edge instance that is linked to it via the _connects_ association.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-5-%C2%A0-edge)[8.1.5.  Edge](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-edge)

Edge is a core module class that represents the adjacency or connectivity relationships among Node elements representing space cells in primal space ( [Figure 21](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-edge)). The Edge class has the following properties:

- _geometry (GM\_Curve)_

- _weight (Real)_


![](<Base64-Image-Removed>)

Figure 21 — Edge and its related classes: CellBoundary, Node and DualSpaceLayer

The property _geometry_ provides the description of a 2D or 3D curve, but similar to Node entities its cardinality can be 0 or 1 as well. The property _weight_ can be used for graph-based applications such as dealing with the impedance representing absolute barriers in transportation problems.

An Edge may be associated with a CellBoundary instance of the primary space via its _duality_ association. This association can be skipped in situations where a CellBoundary is not necessary to represent the link between two CellSpace entities. For example, logical networks or visibility graphs where two CellSpaces connected by visibility may not share a CellBoundary. Finally, an Edge always connects two Nodes.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-6-%C2%A0-dualspacelayer)[8.1.6.  DualSpaceLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-dualspacelayer)

DualSpaceLayer is a feature class for representing the dual space features (e.g., room network) of a given thematic layer. The DualSpaceLayer class is composed of Nodes and Edges for representing the topology of objects from the primal space. The DualSpaceLayer class has the following properties:

- _creationDate (DateTime)_

- _terminationDate (DateTime)_

- _isLogical (Boolean)_

- _isDirected (Boolean)_


![](<Base64-Image-Removed>)

Figure 22 — DualSpaceLayer and its related classes: Node, Edge and Thematic Layer

While _creationDate_ and _terminationDate_ are similar to those of PrimalSpaceLayer, the _isLogical_ property allows differentiating whether the provided network is a geometric or a logical network. This difference may matter for certain applications such as navigation, where a logical network would not be sufficient to evaluate travel distances between cells. Similarly, the _isDirected_ property allows to specify if the graph associated with the DualSpaceLayer is directed or not. A directed graph implies that the node directions should be considered in the applications. Currently, the order of the nodes in the implementation formats determines their direction. Additionally, a DualSpace provides references to all its related Node and Edge entities through its _nodeMember_ and _edgeMember_ compositions.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-7-%C2%A0-interlayerconnection)[8.1.7.  InterLayerConnection](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-interlayerconnection)

The InterLayerConnection class describes the connection between two layers in IndoorGML, either of type PrimalSpaceLayer or DualSpaceLayer ( [Figure 23](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-interlayerconnection)). The InterLayerConnection class contains the following properties:

- _typeOfTopoExpression (TopoExpressionValue)_

- _comment (CharacterString)_


![](<Base64-Image-Removed>)

Figure 23 — InterLayerConnection and its related classes: CellSpace, Node, ThematicLayer and IndoorFeatures

The _typeOfTopoExpression_ property represents the topological relationship between two layers. _typeOfTopoExpression_ is a code list with the following values: _contains, within, crosses, overlaps_ and _equals_. Those topological values are in the form of verbs for which the subject is the first instance of the _connectedLayers_ property. In other words, for two layers successively described by the _connectedLayers_ association, such as Layer 1 and Layer 2, one should read Layer 1 _typeOfTopoExpression_ Layer 2 (e.g., Layer Room _contains_ Layer Furniture).

An InterLayerConnection also describes the cells or nodes that are connected between two layers, using the _connectedCells_ and/or _connectedNodes_ associations. The former is used when the connection is between two primal spaces and the latter is used otherwise. Finally, the _comment_ property can contain an additional description for the InterLayerConnection.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-1-8-%C2%A0-thematiclayer)[8.1.8.  ThematicLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-tehmaticlayer)

The ThematicLayer is a core module class introduced in IndoorGML2.0. ThematicLayer is an aggregation of PrimalSpaceLayer and DualSpaceLayer instances to allow definition of Thematic layers separately ( [Figure 24](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-thematiclayer)). Note, [IndoorGML 1.1](https://docs.ogc.org/is/22-045r5/22-045r5.html#OGC_19-011r4) enables the multi-layer mechanism only for the dual space (the networks). The ThematicLayer class is composed of the following properties:

- _semanticExtension (Boolean)_

- _theme (ThemeLayerValue)_


![](<Base64-Image-Removed>)

Figure 24 — ThematicLayer and its related classes: PrimalSpaceLayer, DualSpaceLayer, InterLayerConnection and IndoorFeatures

The _semanticExtension_ property is a Boolean that indicates whether there is Extension module with additional semantic information associated to the PrimalSpaceLayer. The IndoorGML 2.0 Standard only specifies the Navigation extension module (see [Clause 8.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-indoorgml-navigation)). The use of a Boolean is considered enough to indicate the presence of the Navigation extension. However, this is expected to evolve in the future (into a codeList). The _theme_ property determines what type of representation of the model can be expected in the corresponding layer (e.g., topographic). The _theme_ property comes in the form of a code list which tells whether the layer is of type _Physical, Virtual, Tags_ or _Unknown_.

A _Physical_ layer is a layer that describes the indoor space on the basis of its physical constraints (e.g., the topographic cellular space in [Figure 12](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-same-physical)) ( [Nagel et al., 2009](https://docs.ogc.org/is/22-045r5/22-045r5.html#nagel2009multilayered)). It is the most common type of layer for applications such as indoor navigation, where the physical elements highly constrain the use of the space. Similarly, a layer is qualified as _Virtual_ when its description of the space relies exclusively on virtual, or a combination of physical and virtual extents. For example, the case for functional spaces that can represent spaces necessary for some indoor objects to operate or to be used properly ( [Diakité, 2018](https://docs.ogc.org/is/22-045r5/22-045r5.html#diakite2018spatial)). This is also the case for sensor spaces such as the Wi-Fi spaces represented in [Figure 12](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-cellular-space-same-physical). Finally, the _Tags_ type is useful for describing layers that use symbols or tags to represent the cellular space. The _Tags_ type is a useful representation when the real geometry of the CellSpaces of a given layer are not relevant for a given application. PoI are often represented in a separate layer with their locations only (e.g., in Dual Space). Finally, any layer the does not fall in those previous categories will take the _Unknown_ type.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_c0b4717a-5c8e-4528-86a4-8f05393e16e1)[8.2.  Navigation Extension Module](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-indoorgml-navigation)

The Navigation extension module provides semantic information for indoor space to support indoor navigation applications ( [Figure 25](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-navigation-module)). The IndoorGML 2.0 semantics includes concepts related to navigability and connectivity between cells, obstacles and objects, as well as, routes for specific users. Further specialization of cell is made available by introducing properties that can be used for additional navigation constraints such as temporal access related to as opening hours, or constraints resulting from properties of the navigation path.

![](<Base64-Image-Removed>)

Figure 25 — UML diagram of the Navigation Extension Module (classes in green)

The space cells are classified into two major groups: _NavigableSpace_ and _NonNavigableSpace_. NavigableSpace represents all indoor spaces (e.g., rooms, corridors, windows, stairs) that can be used by a navigation application. Spaces connecting others are also considered by this class (such as openings). NonNavigableSpace represents all indoor spaces that are not navigable, either because they are physically occupied by indoor features (such as furniture or walls) or because of other navigation constraints (e.g., accessibility). Both NavigableSpace and NonNavigableSpace are child’s classes of CellSpace. [Figure 26](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-navigable-space)(a) illustrates such spaces on a 3D model.

NavigableBoundary and NonNavigableBoundary represents boundaries of NavigableSpace and NonNavigableSpace respectively. They are for describing the navigability of the spaces’ sides. For example, for the door space in [Figure 26](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-navigable-space)(b), the sides that are meeting with the walls are of class NonNavigableBoundary, and the rest are NavigableBoundary. They are child’s classes of the CellBoundary class. The association of CellSpace and CellBoundary classes with Node and Edge in IndoorGML core module ensures a link between the navigation module and the dual space.

![](<Base64-Image-Removed>)

Figure 26 — Navigable and Non-navigable spaces (a) and boundaries (b) on a 3D model with walls and furniture (grey), indoor space (blue) and a door space (yellow).

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-1-%C2%A0-navigablespace)[8.2.1.  NavigableSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-navigablespace)

The NavigableSpace class denotes a space in which users can move freely. It has two subclasses GeneralSpace and TransferSpace ( [Figure 27](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-navigablespace)). The subclasses are classified depending on the purpose of the space. The compartmentalized spaces such as corridor, door, lobby, hallway, big room are represented as NavigableSpace. Note, door is represented as NavigableSpace as shown in [Figure 26](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-navigable-space), especially in the 3D case. In 2D, doors are commonly represented as boundaries of rooms and must be considered NavigableBoundaries (see [Clause 8.2.4](https://docs.ogc.org/is/22-045r5/22-045r5.html#subsection-navigableboundary)).

![](<Base64-Image-Removed>)

Figure 27 — NavigableSpace and its related class: CellSpace

NavigableSpace entities can carry information about the type of locomotion, which is the allowed transportation mode in indoor space. The _locomotionType_ property has one of the following values: _Walking, Flying, Rolling_ and _Unspecified_. A Navigable space may handle one or several of the locomotion types listed. Note, the class instances inherit the geometry of its parent CellSpace entity and can therefore be represented as GM\_Solid on 3D data model or GM\_Surface on 2D data model.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-2-%C2%A0-generalspace)[8.2.2.  GeneralSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-generalspace)

The GeneralSpace class is one of the two subclasses of NavigableSpace ( [Figure 28](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-generalspace)). GeneralSpace is identified as any navigable cells such as rooms, lobbies, kitchen, etc., which agents can use for a longer period of time and can serve as starting and target cell in navigation. It carries the property _function_ which specifies details about the function of the cell.

![](<Base64-Image-Removed>)

Figure 28 — GeneralSpace and its related class: NavigableSpace

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-3-%C2%A0-transferspace)[8.2.3.  TransferSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-transferspace)

The class TransferSpace is specialization of NavigableSpace. It is used to model a space that provides passages between GeneralSpaces. Thereby, it typically describes openings (mainly doors but also windows) for horizontal transfer and entrances to staircase or lift cells for vertical transfers. Similarly to the GeneralSpace class, TransferSpace carries a _function_ property that describes whether the space is an AnchorSpace (a space allowing to connect the indoor and the outdoor) or a BoundarySpace (a space connecting two indoor or two outdoor spaces). Another of its property is _category_ which specified through a codeList the TransferSpaceCategoryType (Door or Window).

![](<Base64-Image-Removed>)

Figure 29 — TransferSpace and its related class: NavigableSpace

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-4-%C2%A0-navigableboundary)[8.2.4.  NavigableBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-navigableboundary)

The NavigableBoundary class is a specialization of a CellBoundary and provides further information related to NavigableSpace ( [Figure 30](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-navigableboundary)). As illustrated in [Figure 26](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-navigable-space), it typically represents the space boundaries that correspond to entrances or exits through which agents navigate from one cell to another. The NavigableBoundary class is therefore mainly found between GeneralSpace and TransferSpace cells but can happen between two GeneralSpace cells as well such as in the case of a room subdivided to distinguish areas of different purposes.

A NavigableSpace is necessarily bound by at least one NavigableBoundary. In the specific case of a TransferSpace, it is expected to have at least two NavigableBoundary instances bound to it, as a TransferSpace serves for transition between connected spaces.

The class carries a _boundaryOrientation_ property and a _navigableBoundaryFunction_ property specifying if the boundary is an _AnchorBoundary_ or a _ConnectionBoundary_ (see [Clause 8.2.3](https://docs.ogc.org/is/22-045r5/22-045r5.html#subsection-transferspace) for more details).

![](<Base64-Image-Removed>)

Figure 30 — NavigableBoundary and its related class: CellBoundary

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-5-%C2%A0-nonnavigablespace)[8.2.5.  NonNavigableSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-nonnavigablespace)

The NonNavigableSpace class represents cells that are occupied by obstacles ( [Figure 31](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-nonnavigablespace)). It can correspond to the structural elements of a building (walls, slabs, etc.) or other indoor features populating the space (furniture, appliances etc.). NonNavigableSpace is a class without properties, but allows options to further classify non-navigable cells.

![](<Base64-Image-Removed>)

Figure 31 — NonNavigableSpace its related class: CellSpace

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-6-%C2%A0-objectspace)[8.2.6.  ObjectSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-obejctspace)

The ObjectSpace ( [Figure 32](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-objectspace)) class is meant to bring additional details to a NonNavigableSpace when it contains some objects that makes it non-navigable. The class has two properties: _containedFeatures (Integer)_, and _description (CharacterString)_.

![](<Base64-Image-Removed>)

Figure 32 — ObjectSpace and its related class: NonNavigableSpace

The _containedFeatures_ property is an integer that describes the number of objects encapsulated within the ObjectSpace and thus, by extension within the parent NonNavigableSpace. The objects in question can be represented in a different layer of the model and the link to the corresponding ObjectSpace can be made through an InterLayerConnection instance with a _within_ or _contains_ relationship. The _description_ property is meant to provide any relevant information regarding the objects contained within the space in plain text.

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-7-%C2%A0-nonnavigableboundary)[8.2.7.  NonNavigableBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-nonnavigableboundary)

NonNavigableBoundary entities represent the boundaries between two NonNavigableSpace cells or between a NavigableSpace and a NonNavigableSpace cells ( [Figure 33](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-uml-nonnavigableboundary)). As such, it is the type of boundary that can be found typically at the lateral sides of a TransferSpace (see [Figure 26](https://docs.ogc.org/is/22-045r5/22-045r5.html#fig-navigable-space)(b)), corresponding for example to the walls surrounding a door.

![](<Base64-Image-Removed>)

Figure 33 — NonNavigableBoundary and its related classes: CellBoundary

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#8-2-8-%C2%A0-route)[8.2.8.  Route](https://docs.ogc.org/is/22-045r5/22-045r5.html\#subsection-route)

The Route class is a specialization of a Dual space that represents a subset of Network (logical or physical), which includes a path to navigate through indoor space. It is usually defined as the result of a path finding query.

The Route class has one property: _creationDate_. Because dynamic indoor environments may imply change in space availability and accessibility, a suitable path at a given time may not be suitable at another time. For this reason, the _creationDate_ property helps indicating at which time a given route was created. The _routeNode_ and _routeEdge_ properties are both ordered sequences of Node and Edge references to describe the different parts of the route path. Therefore, the first and last _routeNode_ elements correspond respectively to the starting and destination points of the route.

![](<Base64-Image-Removed>)

Figure 34 — Route and its related classes: Node and Edge

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_18bac525-7a82-4b16-a3aa-72b91a218591)[8.3.  Requirements](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_9d46501c-f58c-41d4-a34e-7853a650a15b)

In this subsection, the requirements for implementing IndoorGML Part 1 – Conceptual Model are defined. The implementation of IndoorGML Part I SHALL be in conformance with the requirements given in the list below.

| [Requirements class 1](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f) |
| --- |
| Identifier | `http://www.opengis.net/spec/indoorgml/2.0/req` |
| Target type | Implementation Specification |
| Conformance class | Conformance class A.1: `[http://www.opengis.net/spec/indoorgml/2.0/conf](https://docs.ogc.org/is/22-045r5/22-045r5.html#_14cf0b7a-ddd2-9337-860e-2e83ee23c337)` |
| Normative statements | Requirement 1: `[/req/umlclassdiagram](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-umlclassdiagram)`<br>Requirement 2: `[/req/thematiclayer](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-thematiclayer)`<br>Requirement 3: `[/req/cellspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellspace)`<br>Requirement 4: `[/req/cellboundary](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellboundary)`<br>Requirement 5: `[/req/node](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-node)`<br>Requirement 6: `[/req/edge](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-edge)`<br>Requirement 7: `[/req/interlayerconnection](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection)`<br>Requirement 8: `[/req/objectspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-objectspace)` |

| [Requirement 1: UML Class Diagram](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-umlclassdiagram) |
| --- |
| Identifier | `/req/umlclassdiagram` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | The Implementation Specification SHALL contain or represents the same concepts as defined in the UML class diagram – |
| Statement | - Contain elements which represent the same concept as that defined for the UML class,<br>  <br>- Represent associations of the UML classes and their superclasses with the same source, target, direction, roles, and multiplicities, and<br>  <br>- Contain the attributes of the classes and their superclasses with the same name, definition, type, code list, and multiplicity. |

| [Requirement 2: Thematic Layer](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-thematiclayer) |
| --- |
| Identifier | `/req/thematiclayer` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | Any feature of a thematic layer SHALL belong to the same theme. |

| [Requirement 3: Cell Space](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellspace) |
| --- |
| Identifier | `/req/cellspace` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | Cells belonging to the same primal space layer SHALL not intersect with each other. |

| [Requirement 4: Cell Boundary](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellboundary) |
| --- |
| Identifier | `/req/cellboundary` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | Cell boundaries belonging to the same primal space layer SHALL not intersect. |
| B | The geometry of cell boundary SHALL not exceed the extent of the corresponding cell space. |

| [Requirement 5: Node](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-node) |
| --- |
| Identifier | `/req/node` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | When the isLogical property of a DualSpaceLayer is set to FALSE, the geometries of its Node instances SHALL be spatially located inside of their corresponding CellSpaces. |

| [Requirement 6: Edge](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-edge) |
| --- |
| Identifier | `/req/edge` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | No self-intersection is allowed when its geometry is given. |
| B | If dualspaceLayer.directed=true, then the order of nodes represents the direction. |

| [Requirement 7: Interlayer Connection](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection) |
| --- |
| Identifier | `/req/interlayerconnection` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | Two target cell spaces (or nodes) SHALL not belong to a same primal space layer (or dual space layer). |
| B | Connected nodes or connected cells SHALL be consistent with connected layers. This means that the target cell spaces (or nodes) SHALL belong to primal space layer (or dual space layer) of the connected layer. |
| C | The cardinalities of Node (connectedNodes property) and CellSpace (connectedCells property) SHALL either be 0 or 2 but can never be 1. |
| D | Two connectedNodes are not commutative. For example, “node _A_ contains node B” does not mean “node _B_ contains node A”. |

| [Requirement 8: ObjectSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-objectspace) |
| --- |
| Identifier | `/req/objectspace` |
| Included in | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| A | ObjectSpace instances also fall under the non-overlapping constraint of CellSpaces. As such, they SHOULD not overlap with any other CellSpace or its specialized classes. Therefore, ObjectSpace can either be carved out of the space containing them or they can be defined in different layers (to avoid complex Boolean operations for example). |

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_526b41df-19a0-4831-9d27-7ffab1160e1f)[9.  Data Dictionary and Requirements](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-datadictionary)

In this section, the data dictionary of the feature types defined in IndoorGML 2.0 UML class diagram are defined. The aim is to clarify the concepts of each feature type and help the implementation of this standard. The data dictionary is defined based on ISO / TC 211 Standards, particularly [ISO 19109](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19109) for the rules for application schema, [ISO 19107](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19107) for spatial schema, and [ISO 19136](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19136-1) for GML. As IndoorGML 2.0 is a model based on these base standards, the data dictionary for the feature types defined by these standards is not included in this section. For example, the properties of GML AbstractFeature such as **gmlID**, and **name** are not described in the data dictionary. The data dictionary of the feature types defined in [Clause 8](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-data-model) is provided in the following subsections.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_9273f722-717f-4b82-bfc5-1cd15a670d6b)[9.1.  Feature Types in Core Module](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-features-in-core)

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-1-%C2%A0-indoorfeatures)[9.1.1.  IndoorFeatures](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-indoorfeatures)

|     |     |     |
| --- | --- | --- |
| **Name** | **IndoorFeatures** |
| **Definition** | Set of all features and their relationships to describe a given indoor space. |
| **Super classes** | GML AbstractFeature |
| **Aggregation** | **Role name** | **Class and Cardinality** |
| layers | ThematicLayer \[1..\*\] |
| layerConnections | InterLayerConnection \[0..\*\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| none |  |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-2-%C2%A0-thematiclayer)[9.1.2.  ThematicLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-thematiclayer)

|     |     |     |
| --- | --- | --- |
| **Name** | **ThematicLayer** |
| **Definition** | Aggregation of features for a specific theme consisting of primal space layer and dual space layer. |
| **Super classes** | GML AbstractFeature |
| **Aggregation** | **Role name** | **Class and Cardinality** |
| primalSpace | PrimalSpaceLayer \[0..1\] |
| dualSpace | DualSpaceLayer \[0..1\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| semanticExtension | Boolean \[1..1\] |
| theme | ThemeLayerValue\[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/thematiclayer | Any feature of a thematic layer SHALL belong to the same theme (Requirement ID: [/req/thematiclayer](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-thematiclayer)) |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-3-%C2%A0-primalspacelayer)[9.1.3.  PrimalSpaceLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-primalspacelayer)

|     |     |     |
| --- | --- | --- |
| **Name** | **PrimalSpaceLayer** |
| **Definition** | Aggregation of cell spaces and cell boundaries describing the topography of a given theme in indoor space. |
| **Super classes** | GML AbstractFeature |
| **Aggregation** | **Members** | **Class and Cardinality** |
| cellSpaceMember | CellSpace \[1..\*\] |
| cellBoundaryMember | CellBoundary \[0..\*\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| creationDate | DateTime \[0..1\] |
| terminationDate | DateTime \[0..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-4-%C2%A0-cellspace)[9.1.4.  CellSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-cellspace)

|     |     |     |
| --- | --- | --- |
| **Name** | **CellSpace** |
| **Definition** | The basic unit of indoor space, such as room and corridor, the union of which makes the entire indoor space |
| **Super classes** | GML AbstractFeature |
| **Association** | **Role name** | **Class and Cardinality** |
| boundedBy | CellBoundary \[0..\*\] |
| duality | Node \[0..1\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| cellSpaceGeom | CellSpaceGeometryType\[0..1\] |
| cellSpaceName | CharacterString \[0..1\] |
| externalReference | ExternalReferenceType \[0..1\] |
| level | CharacterString \[0..1\] |
| PoI | Boolean \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/cellspace | Cell spaces belonging to the same primal space layer SHALL not overlap. (Requirement ID: [/req/cellspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellspace)) |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-5-%C2%A0-cellboundary)[9.1.5.  CellBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-cellboundary)

|     |     |     |
| --- | --- | --- |
| **Name** | **CellBoundary** |
| **Definition** | Explicit boundary of cell space, to which we may assign additional properties such as material, texture, etc. |
| **Super classes** | GML AbstractFeature |
| **Association** | **Role name** | **Class and Cardinality** |
| duality | Edge \[0..1\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| cellBoundaryGeom | CellBoundaryGeometryType \[0..1\] |
| externalReference | ExternalReferenceType \[0..1\] |
| isVirtual | Boolean \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/cellboundary-1 | Cell boundaries belonging to the same primal space layer should not intersect. (Requirement ID: [/req/cellboundary-A](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellboundary)) |
| Indoorgml2/constraints/cellboundary-2 | The geometry of cell boundary SHALL not exceed the extent of the corresponding cell space. (Requirement ID: [/req/cellboundary-B](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellboundary)) |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-6-%C2%A0-dualspacelayer)[9.1.6.  DualSpaceLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-dualspacelayer)

|     |     |     |
| --- | --- | --- |
| **Name** | **Node** |
| **Definition** | Dual space layer corresponds to primal space layer and mainly describes adjacency or connectivity relationship between nodes, where node is an abstraction of cell space and edge is a relationship between two nodes. It is a graph composed of nodes and edges. |
| **Super classes** | GML AbstractFeature |
| **Composition** | **Role name** | **Class and Cardinality** |
| nodeMember | Node \[1..\*\] |
| edgeMember | Edge \[0..\*\] |
| **Property** | **Property name** | **Type and Cardinality** |
| creationDate | DateTime \[0..1\] |
| terminationDate | DateTime \[0..1\] |
| isLogical | Boolean \[1..1\] |
| isDirected | Boolean \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-7-%C2%A0-node)[9.1.7.  Node](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-node)

|     |     |     |
| --- | --- | --- |
| **Name** | **Node** |
| **Definition** | Space abstraction of cell space in dual space to a point or virtual point, which is defined as 0-dimensional topological primitive in ISO 19107. |
| **Super classes** | GML AbstractFeature |
| **Association** | **Role name** | **Class and Cardinality** |
| duality | CellSpace \[1..1\] |
| connects | Edge \[0..\*\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| geometry | GM\_Point \[0..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/node | When the isLogical property of a DualSpaceLayer is set to FALSE, the geometries of its Node instances SHALL be spatially located inside of their corresponding CellSpaces. (Requirement ID: [/req/node](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-node)) |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-8-%C2%A0-edge)[9.1.8.  Edge](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-edge)

|     |     |     |
| --- | --- | --- |
| **Name** | **Edge** |
| **Definition** | Adjacency or connectivity relationship between nodes, which is defined as 1-dimensional topological primitive in ISO 19107. |
| **Super classes** | GML AbstractFeature |
| **Association** | **Role name** | **Class and Cardinality** |
| connects | Node \[2..2\] |
| duality | CellBoundary \[0..1\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| geometry | GM\_Curve \[0..1\] |
| weight | Real \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/edge-1 | No self-intersection is allowed when its geometry is given. (Requirement ID: [/req/edge-A](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-edge)) |
| Indoorgml2/constraints/edge-2 | If dualspaceLayer.directed=true, then the order of nodes represents the direction. (Requirement ID: [/req/edge-B](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-edge)) |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-1-9-%C2%A0-interlayerconnection)[9.1.9.  InterLayerConnection](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-interlayerconnection)

|     |     |     |
| --- | --- | --- |
| **Name** | **InterLayerConnection** |
| **Definition** | Relationship between cell spaces and nodes in two different thematic layers |
| **Super classes** | GML AbstractFeature |
| **Association** | **Role name** | **Class and Cardinality** |
| connectedLayers | ThematicLayer \[2..2\] |
| connectedNodes | Node \[0..2\] |
| connectedCells | CellSpace \[0..2\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| comment | CharacterString \[0..1\] |
| typeOfTopoExpression | TopoExpressiveValue \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/interlayerconnection-1 | Two target cell spaces (or nodes) SHALL not belong to a same primal space layer (or dual space layer) (Requirement ID: [/req/interlayerconnection-A](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection)) |
| Indoorgml2/constraints/interlayerconnection-2 | Connected nodes or connected cells SHALL be consistent with connected layers. This means that the target cell spaces (or nodes) SHALL belong to primal space layer (or dual space layer) of the connected layer. (Requirement ID: [/req/interlayerconnection-B](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection)) |
| Indoorgml2/constraints/interlayerconnection-3 | The cardinalities of Node and CellSpace SHALL either be 0 or 2 but can never be 1. (Requirement ID: [/req/interlayerconnection-C](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection)) |
| Indoorgml2/constraints/interlayerconnection-4 | Two connectedNodes are not commutative. For example, “node _A_ contains node B” does not mean “node _B_ contains node A”. (Requirement ID: [/req/interlayerconnection-D](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection)) |

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_d3e9ed92-0b7e-4994-b4df-8ae58c8e1f3e)[9.2.  Feature Types in Navigation Module](https://docs.ogc.org/is/22-045r5/22-045r5.html\#section-features-in-navigation)

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-1-%C2%A0-navigablespace)[9.2.1.  NavigableSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-navigablespace)

|     |     |     |
| --- | --- | --- |
| **Name** | **NavigableSpace** |
| **Definition** | A cell space in which users can move freely |
| **Super classes** | CellSpace |
| **Properties** | **Property name** | **Type and Cardinality** |
| locomotionType | LocomotionAccessType \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-2-%C2%A0-nonnavigablespace)[9.2.2.  NonNavigableSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-nonnavigablespace)

|     |     |     |
| --- | --- | --- |
| **Name** | **NavigableSpace** |
| **Definition** | A cell space in which users cannot move |
| **Super classes** | CellSpace |
| **Properties** | **Property name** | **Type and Cardinality** |
| none |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-3-%C2%A0-generalspace)[9.2.3.  GeneralSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-generalspace)

|     |     |     |
| --- | --- | --- |
| **Name** | **GeneralSpace** |
| **Definition** | A type of NavigableSpace such as rooms, lobbies, kitchen, etc., where agents can stay or use for a longer period of time and can serve as starting and target cell in navigation. |
| **Super classes** | NavigableSpace |
| **Properties** | **Property name** | **Type and Cardinality** |
| function | GeneralSpaceFunctionType \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-4-%C2%A0-transferspace)[9.2.4.  TransferSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-transferspace)

|     |     |     |
| --- | --- | --- |
| **Name** | **TransferSpace** |
| **Definition** | A type of NavigableSpace that provides passages between GeneralSpaces |
| **Super classes** | NavigableSpace |
| **Properties** | **Property name** | **Type and Cardinality** |
| function | TransferSpaceFunctionType \[1..1\] |
| category | TransferSpaceCategoryType \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-5-%C2%A0-objectspace)[9.2.5.  ObjectSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-objectspace)

|     |     |     |
| --- | --- | --- |
| **Name** | **ObjectSpace** |
| **Definition** | A type of NonNavigableSpace containing objects that make it non-navigable |
| **Super classes** | NonNavigableSpace |
| **Association** | **Role name** | **Class and Cardinality** |
| none | none |
| **Properties** | **Property name** | **Type and Cardinality** |
| containedFeatures | Integer\[0..1\] |
| description | CharacterString \[0..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| Indoorgml2/constraints/objectspace | ObjectSpace instances also fall under the non-overlapping constraint of CellSpaces. As such, they SHOULD not overlap with any other CellSpace or its specialized classes. Therefore, ObjectSpace can either be carved out of the space containing them or they can be defined in different layers (to avoid complex Boolean operations for example). (Requirement ID: [/req/objectspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-objectspace)) |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-6-%C2%A0-navigableboundary)[9.2.6.  NavigableBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-navigableboundary)

|     |     |     |
| --- | --- | --- |
| **Name** | NavigableBoundary |
| **Definition** | A type of CellBoundary, which agents can pass through. |
| **Super classes** | CellBoundary |
| **Properties** | **Property name** | **Type and Cardinality** |
| boundaryOrientation | Boolean \[0..1\] |
| navigableBoundaryFunction | NavigableBoundaryFunctionType \[1..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-7-%C2%A0-nonnavigableboundary)[9.2.7.  NonNavigableBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-nonnavigableboundary)

|     |     |     |
| --- | --- | --- |
| **Name** | NavigableBoundary |
| **Definition** | A type of CellBoundary, which does not allow passage. |
| **Super classes** | CellBoundary |
| **Properties** | **Property name** | **Type and Cardinality** |
| none |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#9-2-8-%C2%A0-route)[9.2.8.  Route](https://docs.ogc.org/is/22-045r5/22-045r5.html\#dd-route)

|     |     |     |
| --- | --- | --- |
| **Name** | Route |
| **Definition** | A path to navigate between two nodes |
| **Super classes** | GML AbstractFeature |
| **Association** | **Role name** | **Class and Cardinality** |
| routeNode | Node \[2..\*\] |
| routeEdge | Edge \[1..\*\] |
| **Properties** | **Property name** | **Type and Cardinality** |
| creationDate | DateTime \[01..1\] |
| **Constraints** | **Constraint ID** | **Constraint** |
| none |

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_29a52599-a2c7-4417-af9a-82c1d0b53619)[**Annex A**\ \ (normative)\ \ **Abstract Test Suite**](https://docs.ogc.org/is/22-045r5/22-045r5.html\#annex_ATS)

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_149671cc-85fb-41c5-b8a2-80a093882c31)[A.1.  Introduction](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_85c3265a-45b7-df8f-0597-2a36b0500bd7)

This normative annex specifies the test suite, which will be used for the conformance test of OGC IndoorGML 2.0 Part I. As OGC IndoorGML 2.0 Part I is a conceptual model, this test suite is an abstract one and its executable test suite shall depend on the implementation of OGC IndoorGML 2.0 Part I, more precisely the encoding system of OGC IndoorGML 2.0 such as XML, JSON, or SQL.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_5a55aad8-4e6f-40a9-bee3-30e5f5119b13)[A.2.  General Tests](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_124206f2-de5c-7b74-b32e-b244a4b874e2)

Since OGC IndoorGML 2.0 is based on [ISO 19103:2015](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19103), [ISO 19107:2019](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19107), [ISO 19109:2015](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19109), and [ISO 19111:2019](https://docs.ogc.org/is/22-045r5/22-045r5.html#ISO_19111), the abstract tests of these precedent standards shall be applied to OGC IndoorGML 2.0.

## [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_11273b8d-8373-4198-b802-ecc66a60315d)[A.3.  Conformance Class](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_07638f65-ec1e-25ce-9697-302e65010550)

| [Conformance class A.1](https://docs.ogc.org/is/22-045r5/22-045r5.html#_14cf0b7a-ddd2-9337-860e-2e83ee23c337) |
| --- |
| Identifier | `http://www.opengis.net/spec/indoorgml/2.0/conf` |
| Requirements class | Requirements class 1: `[http://www.opengis.net/spec/indoorgml/2.0/req](https://docs.ogc.org/is/22-045r5/22-045r5.html#_4ebdaef7-10e3-5fb9-7540-059815ea9a3f)` |
| Target Type | Implementation Specification |
| Conformance tests | Abstract test A.1: `[/ats/umldatamadel](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_umldatamadel)`<br>Abstract test A.2: `[/ats/thematiclayer](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_thematiclayer)`<br>Abstract test A.3: `[/ats/cellspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_cellspace)`<br>Abstract test A.4: `[/ats/cellboundary](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_cellboundary)`<br>Abstract test A.5: `[/ats/node](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_node)`<br>Abstract test A.6: `[/ats/edge](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_edge)`<br>Abstract test A.7: `[/ats/interlayerconnection](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_interlayerconnection)`<br>Abstract test A.8: `[/ats/objectspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_objectspace)` |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-1-%C2%A0-uml-data-model)[A.3.1.  UML Data Model](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_259f3c47-3849-17d9-0863-a76164f56ce6)

| [Abstract test A.1](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_umldatamadel) |
| --- |
| Identifier | `/ats/umldatamadel` |
| Requirement | Requirement 1: `[/req/umlclassdiagram](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-umlclassdiagram)` |
| Test purpose | UML class diagram defined in [Clause 8](https://docs.ogc.org/is/22-045r5/22-045r5.html#section-data-model) SHALL be correctly applied to any implementation of IndoorGML Part 2 – Conceptual Model |
| Test method | Manual or automated inspection |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-2-%C2%A0-class-thematiclayer)[A.3.2.  Class ThematicLayer](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_a090a8b4-a1e2-8b7c-62d7-63d6f9ad4b33)

| [Abstract test A.2](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_thematiclayer) |
| --- |
| Identifier | `/ats/thematiclayer` |
| Requirement | Requirement 2: `[/req/thematiclayer](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-thematiclayer)` |
| Test purpose | Any feature of a thematic layer SHALL belong to the same theme. |
| Test method | Manual or automated inspection |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-3-%C2%A0-class-cellspace)[A.3.3.  Class CellSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_ba254b2a-1be9-933d-c7e8-bb7d95b9ac83)

| [Abstract test A.3](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_cellspace) |
| --- |
| Identifier | `/ats/cellspace` |
| Requirement | Requirement 3: `[/req/cellspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellspace)` |
| Test purpose | Cells belonging to the same primal space layer SHALL not intersect with each other. |
| Test method | Automated inspection by geometric computation |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-4-%C2%A0-class-cellboundary)[A.3.4.  Class CellBoundary](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_708645d5-7738-a998-57b2-43668d849f74)

| [Abstract test A.4](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_cellboundary) |
| --- |
| Identifier | `/ats/cellboundary` |
| Requirement | Requirement 4: `[/req/cellboundary](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-cellboundary)` |
| Test purpose | - Cell boundaries belonging to the same primal space layer SHALL not intersect.<br>  <br>- The geometry of cell boundary SHALL not exceed the extent of the corresponding cell space. |
| Test method | Automated inspection by geometric computation |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-5-%C2%A0-class-node)[A.3.5.  Class Node](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_e614f74e-cb2a-bcbc-6343-8f0f8d70ef87)

| [Abstract test A.5](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_node) |
| --- |
| Identifier | `/ats/node` |
| Requirement | Requirement 5: `[/req/node](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-node)` |
| Test purpose | When the isLogical property of a DualSpaceLayer is set to TRUE, the geometries of its Node instances SHALL be spatially located inside of their corresponding CellSpaces. |
| Test method | Automated inspection by geometric computation |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-6-%C2%A0-class-edge)[A.3.6.  Class Edge](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_dd96f378-cc38-f438-bd5b-8c78f3211970)

| [Abstract test A.6](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_edge) |
| --- |
| Identifier | `/ats/edge` |
| Requirement | Requirement 6: `[/req/edge](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-edge)` |
| Test purpose | - No self-intersection is allowed when its geometry is given.<br>  <br>- If dualspaceLayer.directed=true, then the order of nodes represents the direction. |
| Test method | Automated inspection by geometric computation |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-7-%C2%A0-class-interlayerconnection)[A.3.7.  Class InterLayerConnection](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_211ec729-da54-5598-873e-55186c997d60)

| [Abstract test A.7](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_interlayerconnection) |
| --- |
| Identifier | `/ats/interlayerconnection` |
| Requirement | Requirement 7: `[/req/interlayerconnection](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-interlayerconnection)` |
| Test purpose | - Two target cell spaces (or nodes) SHALL not belong to a same primal space layer (or dual space layer).<br>  <br>- Connected nodes or connected cells SHALL be consistent with connected layers. This means that the target cell spaces (or nodes) SHALL belong to primal space layer (or dual space layer) of the connected layer.<br>  <br>- The cardinalities of Node and CellSpace SHALL either be 0 or 2 but can never be 1.<br>  <br>- Two connectedNodes are not commutative. For example, “node _A_ contains node B” does not mean “node _B_ contains node A”. |
| Test method | Automated inspection by geometric computation |

### [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#a-3-8-%C2%A0-class-objectspace)[A.3.8.  Class ObjectSpace](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_269d7849-86b7-a2e0-fa1a-5388bbda3219)

| [Abstract test A.8](https://docs.ogc.org/is/22-045r5/22-045r5.html#_ats_objectspace) |
| --- |
| Identifier | `/ats/objectspace` |
| Requirement | Requirement 8: `[/req/objectspace](https://docs.ogc.org/is/22-045r5/22-045r5.html#req-objectspace)` |
| Test purpose | ObjectSpace instances also fall under the non-overlapping constraint of CellSpaces. As such, they SHOULD not overlap with any other CellSpace or its specialized classes. Therefore, ObjectSpace can either be carved out of the space containing them or they can be defined in different layers (to avoid complex Boolean operations for example). |
| Test method | Automated inspection by geometric computation |

# [Anchor](https://docs.ogc.org/is/22-045r5/22-045r5.html\#_85abadd3-bde8-4ed6-94a8-b688b5aa521f) Bibliography

\[1\]  Apple Inc.: OGC 20-094, _Indoor Mapping Data Format_. Open Geospatial Consortium (2021). [https://docs.ogc.org/cs/20-094/index.html](https://docs.ogc.org/cs/20-094/index.html).

\[2\]  Policy SWG: OGC 08-131r3, _The Specification Model — Standard for Modular specifications_. Open Geospatial Consortium (2009). [https://portal.ogc.org/files/?artifact\_id=34762&version=2](https://portal.ogc.org/files/?artifact_id=34762&version=2).

\[3\]  Gerhard Gröger, Thomas H. Kolbe, Claus Nagel, Karl-Heinz Häfele: OGC 12-019, _OGC City Geography Markup Language (CityGML) Encoding Standard_. Open Geospatial Consortium (2012). [http://www.opengis.net/spec/citygml/2.0](http://www.opengis.net/spec/citygml/2.0).

\[4\]  David Burggraf: OGC 12-007r2, _OGC KML 2.3_. Open Geospatial Consortium (2015). [http://www.opengis.net/doc/IS/kml/2.3.0](http://www.opengis.net/doc/IS/kml/2.3.0).

\[5\]  Jiyeong Lee, Ki-Joune Li, Sisi Zlatanova, Thomas H. Kolbe, Claus Nagel, Thomas Becker, Hye-Young Kan: OGC 19-011r4, _OGC® IndoorGML 1.1_. Open Geospatial Consortium (2020). [http://www.opengis.net/doc/IS/indoorgml/1.1.0](http://www.opengis.net/doc/IS/indoorgml/1.1.0).

\[6\]  ISO: ISO 16739-1, _Industry Foundation Classes (IFC) for data sharing in the construction and facility management industries — Part 1: Data schema_. International Organization for Standardization, Geneva [https://www.iso.org/standard/84123.html](https://www.iso.org/standard/84123.html).

\[7\]  ISO: ISO 19152, _Geographic information — Land Administration Domain Model (LADM)_. International Organization for Standardization, Geneva [https://www.iso.org/standard/51206.html](https://www.iso.org/standard/51206.html).

\[8\]  Yan, J., Diakité, A. A., Zlatanova, S.: A generic space definition framework to support seamless indoor/outdoor navigation systems. Transactions in GIS, 23, 6, 1273-1295 (2019)

\[9\]  Zlatanova, S., Yan, J., Wang, Y., Diakité, A., Isikdag, U., Sithole, G., Barton, J.: Spaces in Spatial Science and Urban Applications—State of the Art Review. ISPRS International Journal of Geoinformation, 9, 1, 58 (2020)

\[10\]  Alattas, A., Zlatanova, S., Van Oosterom, P., Chatzinikolaou, E., Lemmen, C., Li, K. J.: Supporting Indoor Navigation Using Access Rights to Spaces Based on Combined Use of IndoorGML and LADM Models. ISPRS International Journal of Geoinformation. 6, 12, 384 (2017)

\[11\]  Becker, T., Nagel, C., and Kolbe, T. H.: A Multilayered Space-Event Model for Navigation in Indoor Spaces. Proc. 3rd International Workshop on 3D Geoinformation. 61-77 (2009)

\[12\]  Diakité, A. A., Zlatanova, S.: Spatial subdivision of complex indoor environments for 3D indoor navigation. International Journal of Geographical Information Science. 32, 2, 213-235 (2018)

\[13\]  Egenhofer M.J.: A formal definition of binary topological relationships. In: Litwin W., Schek HJ. (eds) Foundations of Data Organization and Algorithms, FODO 1989, Lecture Notes in Computer Science. 367, 457–472 (1989)

\[14\]  Gröger, G., B. George: Geometry and Topology. In: Kresse, W., Danko, D. (eds) Springer Handbook of Geographic Information. 303-321 (2012)

\[15\]  Morris, S.: Topology Without Tears, [http://www.topologywithouttears.net/topbook2023.pdf](http://www.topologywithouttears.net/topbook2023.pdf)

\[16\]  Munkres, J. R.: Elements Of Algebraic Topology (1st ed.). CRC Press. [https://doi.org/10.1201/9780429493911](https://doi.org/10.1201/9780429493911) (1984)

\[17\]  Lee, J.: A spatial access-oriented implementation of a 3D GIS topological data model for urban entities. GeoInformatica, 8, 237-264 (2004)

\[18\]  Princeton University.: WordNet, [https://wordnet.princeton.edu/](https://wordnet.princeton.edu/)