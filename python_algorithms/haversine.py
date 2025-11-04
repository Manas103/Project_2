import math

EARTH_RADIUS_KM = 6371.0

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    def to_radians(degrees: float) -> float:
        return degrees * math.pi / 180.0

    lat1_rad = to_radians(lat1)
    lon1_rad = to_radians(lon1)
    lat2_rad = to_radians(lat2)
    lon2_rad = to_radians(lon2)

    d_lat = lat2_rad - lat1_rad
    d_lon = lon2_rad - lon1_rad

    a = (
        math.sin(d_lat / 2) * math.sin(d_lat / 2) +
        math.cos(lat1_rad) *
        math.cos(lat2_rad) *
        math.sin(d_lon / 2) *
        math.sin(d_lon / 2)
    )

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return EARTH_RADIUS_KM * c

def km_to_miles(km: float) -> float:
    return km * 0.621371

