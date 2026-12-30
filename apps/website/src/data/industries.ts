// The client named corporate organisations, government agencies and institutions.
// The industries below are a proposed list. Set confirmed to true once agreed.
export const industriesConfirmed = false;

export const industries = [
  { name: 'Government and public sector', needs: 'Tendered goods, vehicles, office and field equipment, project delivery.', divisions: ['government-institutional-contracts', 'fleet-management-mobility'] },
  { name: 'Education and health institutions', needs: 'Equipment, furniture and consumables bought through formal procurement.', divisions: ['government-institutional-contracts', 'procurement-general-supply'] },
  { name: 'Energy, oil and gas', needs: 'Industrial equipment, parts from manufacturers, site logistics.', divisions: ['oem-partnerships-distribution', 'project-contracting-delivery'] },
  { name: 'Construction and infrastructure', needs: 'Materials, plant, and deliveries timed to work on site.', divisions: ['project-contracting-delivery', 'procurement-general-supply'] },
  { name: 'Manufacturing', needs: 'Machinery, spare parts and maintenance materials.', divisions: ['oem-partnerships-distribution', 'procurement-general-supply'] },
  { name: 'Financial and professional services', needs: 'Office supplies, equipment, and pool or executive vehicles.', divisions: ['procurement-general-supply', 'fleet-management-mobility'] },
  { name: 'Logistics and field services', needs: 'Vehicles, fleet outsourcing, maintenance and monitoring.', divisions: ['fleet-management-mobility'] },
];
