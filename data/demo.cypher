MERGE (module:Module {code: 'DEMO101'})
MERGE (report:Assessment {id: 'demo101-report'})
SET report.title = 'Project report', report.deadline = date('2027-01-15')
MERGE (talk:Assessment {id: 'demo101-talk'})
SET talk.title = 'Presentation'
MERGE (module)-[:HAS_ASSESSMENT]->(report)
MERGE (module)-[:HAS_ASSESSMENT]->(talk);
