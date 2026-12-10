'use strict';

// Coordinates are pixel locations on pages 5–7 of the supplied GEM Layout + Access PDF.
const siteMaps = {
  campus: {
    label:'Landmarks', page:5, width:1253, height:850, image:'gem-map-campus.webp',
    alt:'GEM campus plan annotated with named buildings, courts, gardens and parking areas.',
    points:[
      ['1','Entrance Courtyard',793,432,'Arrival landmark for the demo route.'],
      ['2','Ticketing Building',853,439,'Use museum signage for admissions and ticketing.'],
      ['3','Grand Hall',645,356,'The named landmark for the Grand Hall stop.'],
      ['4','Museum Building',631,412,'Campus reference for indoor gallery and staircase stops.'],
      ['5','Khufu’s Boats Museum',473,360,'Listed as a separate museum building on the campus plan.'],
      ['6','Glass Court',551,281,'A named courtyard landmark on the campus plan.'],
      ['7','Children’s Park',525,442,'Shown beside the Land of Egypt Gardens.'],
      ['8','Land of Egypt Gardens',423,474,'Outdoor landmark labeled on the campus plan.']
    ]
  },
  gates: {
    label:'Gates', page:6, width:879, height:906, image:'gem-map-gates.webp',
    alt:'GEM access map with numbered green markers around the campus perimeter.',
    points:[
      ['1','Gate 1',450,175,'The source leaves its purpose blank.'],
      ['2','Gate 2',622,320,'Visitor pickup and drop-off, including ride-hailing.'],
      ['3','Gate 3',773,469,'EGOTH 1'],
      ['4','Gate 4',817,514,'EGOTH 1'],
      ['5','Gate 5',796,602,'EGOTH 2'],
      ['6','Gate 6',335,860,'EGOTH 2'],
      ['7','Gate 7',273,827,'Fine dining'],
      ['7′','Gate 7′',null,null,'Conservation Center. Listed in the table without a plotted marker.'],
      ['8','Gate 8',30,535,'Gema access'],
      ['9','Gate 9',141,176,'Staff, VIP, loading, staff visitors and event setup.'],
      ['10','Bus pickup',380,149,'Pickup point shown as number 10 in the reference.']
    ]
  },
  exits: {
    label:'Exits', page:7, width:897, height:906, image:'gem-map-exits.webp',
    alt:'Museum exits marked in yellow around the campus perimeter.',
    points:[
      ['A','Exit marker A',131,180,'Upper-left marker in the reference view.'],
      ['B','Exit marker B',558,266,'Upper-right marker in the reference view.'],
      ['C','Exit marker C',717,421,'Middle-right marker in the reference view.'],
      ['D','Exit marker D',824,526,'Lower of the two central markers on the right edge.'],
      ['E','Exit marker E',864,581,'Furthest-right marker in the reference view.'],
      ['F','Exit marker F',282,855,'Bottom marker in the reference view.']
    ]
  }
};
const campusAnchor = {atrium:'3',stair:'4',daily:'4',craft:'4',royal:'4',plaza:'1',hall:'3',stories:'4'};
