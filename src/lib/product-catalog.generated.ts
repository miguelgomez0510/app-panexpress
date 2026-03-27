export const productSourceFiles = [
  "RECETAS PAN 2025.xlsx",
  "RECETAS PAN.xlsx",
  "Torta Casera por gramos.xlsx"
] as const;

export const barProductNames = [
  "Barra 2500",
  "Barra 3500",
  "Barra 5000"
] as const;

export const manualReviewProductNames = [
  "Pan Croazan",
  "Pan Queso",
  "Torta Casera"
] as const;

export const initialProductCatalog = [
  {
    "id": "prd-barra-2500",
    "code": "BARRA_2500",
    "name": "Barra 2500",
    "category": "Barras",
    "unit": "unidad",
    "publicPrice": 3000,
    "storePrice": 2000,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Barra mediana"
    ],
    "isBarProduct": true
  },
  {
    "id": "prd-barra-3500",
    "code": "BARRA_3500",
    "name": "Barra 3500",
    "category": "Barras",
    "unit": "unidad",
    "publicPrice": 3000,
    "storePrice": 2000,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Barra grande"
    ],
    "isBarProduct": true
  },
  {
    "id": "prd-barra-5000",
    "code": "BARRA_5000",
    "name": "Barra 5000",
    "category": "Barras",
    "unit": "unidad",
    "publicPrice": 3000,
    "storePrice": 2000,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Barra mini"
    ],
    "isBarProduct": true
  },
  {
    "id": "prd-mantequilla",
    "code": "MANTEQUILLA",
    "name": "Mantequilla",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Mantequilla"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-mollete",
    "code": "MOLLETE",
    "name": "Mollete",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Mollete"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-achira",
    "code": "PAN_ACHIRA",
    "name": "Pan Achira",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Achira"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-agridulce-y-royal",
    "code": "PAN_AGRIDULCE_Y_ROYAL",
    "name": "Pan Agridulce Y Royal",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Agridulce y royal"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-bazo",
    "code": "PAN_BAZO",
    "name": "Pan Bazo",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Pan bazo"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-bocadillo",
    "code": "PAN_BOCADILLO",
    "name": "Pan Bocadillo",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Bocadillo"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-coco",
    "code": "PAN_COCO",
    "name": "Pan Coco",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Coco"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-croazan",
    "code": "PAN_CROAZAN",
    "name": "Pan Croazan",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": "Ortografia tomada del Excel. Revisar si el nombre comercial final debe ser 'Croissant' o similar.",
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Croazan"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-cuadrado",
    "code": "PAN_CUADRADO",
    "name": "Pan Cuadrado",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Pan cuadrado"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-fruta",
    "code": "PAN_FRUTA",
    "name": "Pan Fruta",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Pan fruta"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-huevo",
    "code": "PAN_HUEVO",
    "name": "Pan Huevo",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Pan huevo"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-queso",
    "code": "PAN_QUESO",
    "name": "Pan Queso",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": "Nombre recuperado desde la hoja 'Pan queso'; la celda de receta venia como 'Queso'. Revisar denominacion final.",
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Pan queso"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-pan-yema",
    "code": "PAN_YEMA",
    "name": "Pan Yema",
    "category": "Panaderia",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx",
      "RECETAS PAN.xlsx"
    ],
    "sourceSheets": [
      "Yema"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-rosquillas",
    "code": "ROSQUILLAS",
    "name": "Rosquillas",
    "category": "Rosquillas",
    "unit": "unidad",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": null,
    "sourceFiles": [
      "RECETAS PAN 2025.xlsx"
    ],
    "sourceSheets": [
      "Rosquillas"
    ],
    "isBarProduct": false
  },
  {
    "id": "prd-torta-casera",
    "code": "TORTA_CASERA",
    "name": "Torta Casera",
    "category": "Tortas",
    "unit": "gramo",
    "publicPrice": 400,
    "storePrice": 300,
    "isActive": true,
    "notes": "Se clasifica como producto estandar por falta de regla especifica. Revisar precio final por gramo o por porcion.",
    "sourceFiles": [
      "Torta Casera por gramos.xlsx"
    ],
    "sourceSheets": [
      "Costo de recetas"
    ],
    "isBarProduct": false
  }
] as const;
