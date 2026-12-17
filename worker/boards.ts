import { bots, ranks,topHonor } from "../shared/game";
export async function boards(
  db: D1Database,
  user: string,
  week: number,
  day: number,
) {
  const ai = bots
    .filter((b) => b.i % 4 === 1)
    .map(({ i, name, r }) => {
      let weekly = 0;
      for (let d = week * 7 - 3; d <= day; d++)
        weekly += [0, 30, 60, 70, 100][
          Math.abs((d * 13 + i * 17 + d * i) % 11) % 5
        ];
      return [name, weekly, ranks[r].rating, (i * 23) % 181, i];
    });
  const rows = await db
    .prepare(
      `WITH scores AS (
 SELECT id, json_extract(state,'$.nickname') name,0 ai,coalesce(json_extract(state,'$.avatar'),0) avatar,json_extract(state,'$.portrait') portrait,
 coalesce(json_extract(state,'$.honor'),case when json_extract(state,'$.rated')>=30 then json_extract(state,'$.cert') else 0 end) honor,
 CASE WHEN json_extract(state,'$.week')=? THEN json_extract(state,'$.weekly') ELSE 0 END weekly,
 CASE WHEN json_extract(state,'$.rated')>0 THEN round(json_extract(state,'$.skill.rating')) ELSE 0 END skill, stars
 FROM players WHERE json_extract(state,'$.nickname')>''
 UNION ALL SELECT '',value->>0,1,value->>4,'',0,value->>1,value->>2,value->>3 FROM json_each(?)
 ), entries AS (
 SELECT id,name,ai,avatar,portrait,honor,weekly,skill,stars,0 tab,weekly score FROM scores UNION ALL
 SELECT id,name,ai,avatar,portrait,honor,weekly,skill,stars,1,skill FROM scores UNION ALL
 SELECT id,name,ai,avatar,portrait,honor,weekly,skill,stars,2,stars FROM scores
 ), ranked AS (
 SELECT tab,name,ai,avatar,portrait,honor,weekly,skill,stars,id=? self,score,rank() OVER(PARTITION BY tab ORDER BY score DESC) pos,
 row_number() OVER(PARTITION BY tab ORDER BY score DESC,name,id) n FROM entries WHERE score>0
 ) SELECT * FROM ranked WHERE n<=50 OR self ORDER BY tab,n`,
    )
    .bind(week, JSON.stringify(ai), user)
    .all<{honor:number}>();
  return rows.results.map(row=>({...row,honor:topHonor(row.honor)}));
}
