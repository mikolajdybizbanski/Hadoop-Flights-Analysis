from pyspark.sql import SparkSession
from pyspark.sql import functions as F

spark = SparkSession.builder \
    .appName("FlightDataAnalyzer") \
    .master("local[*]") \
    .getOrCreate()

df = spark.read.csv("hdfs://localhost:8020/user/hadoop/aviation_data/flights.csv", header=True, inferSchema=True)


# 1.
punctual_airlines = df.groupBy("AIRLINE").agg(
    F.round(F.avg("DEPARTURE_DELAY"), 2).alias("avg_dep_delay"),
    F.round(F.avg("ARRIVAL_DELAY"), 2).alias("avg_arr_delay")
).fillna(0)

# 2. 
cancellations_by_day = df.groupBy("DAY_OF_WEEK") \
    .agg(F.sum("CANCELLED").alias("total_cancellations")) \
    .orderBy("DAY_OF_WEEK")

# 3. 
delay_causes = df.select(
    F.sum("AIR_SYSTEM_DELAY").alias("AirSystem"),
    F.sum("SECURITY_DELAY").alias("Security"),
    F.sum("AIRLINE_DELAY").alias("Airline"),
    F.sum("LATE_AIRCRAFT_DELAY").alias("LateAircraft"),
    F.sum("WEATHER_DELAY").alias("Weather")
).withColumn("name", F.lit("Suma w minutach")).fillna(0)

# 4. 
seasonal_delays = df.groupBy("MONTH") \
    .agg(F.round(F.avg("ARRIVAL_DELAY"), 2).alias("avg_arrival_delay")) \
    .orderBy("MONTH").fillna(0)

# 5. 
efficiency = df.withColumn("SPEED", (df["DISTANCE"] / df["AIR_TIME"]) * 60) \
    .groupBy("DISTANCE") \
    .agg(F.round(F.avg("SPEED"), 2).alias("avg_speed")) \
    .orderBy("DISTANCE")

# 6.
busiest_airports = df.groupBy("ORIGIN_AIRPORT") \
    .count().orderBy(F.desc("count")).limit(10)

# 7.
raw_sample = df.select(
    "AIRLINE", "FLIGHT_NUMBER", "ORIGIN_AIRPORT", "DESTINATION_AIRPORT", 
    "DEPARTURE_DELAY", "ARRIVAL_DELAY"
).limit(100).fillna(0)

# 8.
route_recommendations = df.groupBy("ORIGIN_AIRPORT", "DESTINATION_AIRPORT", "AIRLINE").agg(
    F.round(F.avg("ARRIVAL_DELAY"), 2).alias("avg_delay"),
    F.round(F.avg("CANCELLED") * 100, 2).alias("cancellation_rate")
).fillna(0)


output_path = "../backend/data/insights/"

punctual_airlines.coalesce(1).write.mode("overwrite").json(output_path + "airlines")
cancellations_by_day.coalesce(1).write.mode("overwrite").json(output_path + "cancellations")
delay_causes.coalesce(1).write.mode("overwrite").json(output_path + "causes")
seasonal_delays.coalesce(1).write.mode("overwrite").json(output_path + "seasons")
efficiency.coalesce(1).write.mode("overwrite").json(output_path + "efficiency")
route_recommendations.coalesce(1).write.mode("overwrite").json(output_path + "recommendations")
busiest_airports.coalesce(1).write.mode("overwrite").json(output_path + "airports")
raw_sample.coalesce(1).write.mode("overwrite").json(output_path + "raw_data")

spark.stop()