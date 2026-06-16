# Aviation Big Data Explorer

## About the Project

**Aviation Big Data Explorer** is an end-to-end application for analyzing large-scale aviation datasets based on the `flights.csv` dataset. The project leverages an **Apache Hadoop** cluster (running in Docker) for distributed data storage, **PySpark** for advanced data aggregation and processing, **Node.js** as the API layer, and **Vite + React** for displaying interactive charts, raw datasets, and a route recommendation system.

## Requirements

* Docker & Docker Compose
* Python 3 (with the `pyspark` library installed)
* Node.js & npm

## Getting Started

### 1. Start the Hadoop Cluster

Navigate to the `hadoop-cluster` directory and start the Docker containers:

```bash
cd hadoop-cluster
docker-compose up -d
```

### 2. Process the Data with PySpark

Navigate to the `hadoop-processing` directory and run the processing script. Make sure the `flights.csv` file is located in this directory.

```bash
cd ../hadoop-processing

docker cp flights.csv hadoop-cluster-namenode-1:/tmp/flights.csv
docker exec -it hadoop-cluster-namenode-1 hdfs dfs -mkdir -p /user/hadoop/aviation_data
docker exec -it hadoop-cluster-namenode-1 hdfs dfs -put /tmp/flights.csv /user/hadoop/aviation_data/

python process_flights.py
```

The script will generate JSON files containing aggregated results and save them to the backend directory.

### 3. Start the Backend API

Navigate to the `backend` directory, install the dependencies, and start the server:

```bash
cd ../backend
npm install
node server.js
```

### 4. Start the Frontend Application

Open a new terminal window, navigate to the `frontend` directory, install the dependencies, and launch the development server:

```bash
cd frontend
npm install
npm run dev
```

The application will be available in your browser at the address displayed in the terminal (typically `http://localhost:5173`).

## Technology Stack

* **Apache Hadoop** – Distributed data storage
* **PySpark** – Big data processing and aggregation
* **Node.js** – REST API backend
* **React + Vite** – Frontend user interface
* **Docker** – Containerized deployment environment
