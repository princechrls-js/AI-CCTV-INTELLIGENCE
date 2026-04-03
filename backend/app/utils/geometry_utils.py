from shapely.geometry import Point, Polygon, LineString

def is_point_in_polygon(point: list, polygon_points: list) -> bool:
    """
    Check if a point [x, y] is inside a polygon defined by a list of [x, y] points.
    """
    if not polygon_points or len(polygon_points) < 3:
        return False
        
    p = Point(point[0], point[1])
    poly = Polygon(polygon_points)
    
    return poly.contains(p)

def is_line_crossed(line_points: list, current_point: list, previous_point: list) -> bool:
    """
    Check if the movement from previous_point to current_point crosses the line_points.
    """
    if not line_points or len(line_points) != 2:
        return False
    if not previous_point or not current_point:
        return False
        
    movement_line = LineString([previous_point, current_point])
    boundary_line = LineString(line_points)
    
    return movement_line.intersects(boundary_line)

def calculate_centroid(bbox: list) -> list:
    """Calculate centroid [cx, cy] of bounding box [x1, y1, x2, y2]."""
    return [
        int((bbox[0] + bbox[2]) / 2),
        int((bbox[1] + bbox[3]) / 2)
    ]
