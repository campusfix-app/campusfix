const buildings = [
  { id: 1, name: "Oda Nebe Hall", code: "ODA" },
  { id: 2, name: "Central Library", code: "LIB" },
  { id: 3, name: "Architecture Studio", code: "ARCH" },
  { id: 4, name: "Freshman Division", code: "FRS" },
  { id: 5, name: "Applied Library", code: "APPL" },
  { id: 6, name: "Special Dormitory", code: "SPE" },
  { id: 7, name: "Registration Office", code: "REG" },
];

export async function getBuildings() {
  return buildings;
}
