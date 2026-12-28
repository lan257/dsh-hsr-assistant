// Fictional records shared by offline tests. These never use a live account or data directory.
export function fixture(names=['Trailblazer','Herta','Asta']){
  return {
    capturedAt:'2026-01-01T18:00:00Z',source:'https://act.hoyolab.com/app/community-game-records-sea/rpg/index.html#/hsr',
    notes:{power:4,maxPower:300,reserve:0,daily:5,dailyMax:500,weekly:1,weeklyMax:3,points:10,pointsMax:100},
    characters:names.map(name=>({name,level:10,eidolon:0,traces:[1,1,1,1],cone:{name:'Example',level:1,rank:1},
      stats:{hp:100,atk:20,def:10,spd:90,crit:5,cdmg:50,dmg:0,break:0,err:100,heal:0,ehr:0,res:0,elation:0,element:'Ice'},
      relics:[{slot:'Head',level:15,main:'HP',value:100,percent:false,subs:['ATK','SPD','DEF','CRIT Rate'].map(key=>({key,value:3,percent:false}))}]})),
    endgame:['Anomaly Arbitration','Forgotten Hall','Pure Fiction','Apocalyptic Shadow'].map(name=>({name,status:'no_data',period:'Example season'}))
  }
}
