self.importScripts('spark-md5.min.js');

self.onmessage = async e => {
  const { file, chunkSize = 2 * 1024 * 1024 } = e.data; // 2 MB 一片
  const spark = new self.SparkMD5.ArrayBuffer();
  const chunks = Math.ceil(file.size / chunkSize);

  for (let i = 0; i < chunks; i++) {
    const start = i * chunkSize;
    const end   = Math.min(start + chunkSize, file.size);
    const buf   = await file.slice(start, end).arrayBuffer();
    spark.append(buf);

    // 进度
    self.postMessage({ progress: ((i + 1) / chunks) * 100 });
  }

  const hash = spark.end();
  self.postMessage({ hash });
};