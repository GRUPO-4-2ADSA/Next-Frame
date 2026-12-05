package org.example;

import io.github.cdimascio.dotenv.Dotenv;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.regions.Region;

import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.core.sync.ResponseTransformer;
import java.nio.file.Paths;

public class S3Service {

    private static final Dotenv dotenv = Dotenv.load();

    private final String bucket = dotenv.get("AWS_S3_BUCKET");
    private final String arquivo = dotenv.get("AWS_S3_KEY");

    private final S3Client s3Client = S3Client.builder()
            .region(Region.of(dotenv.get("AWS_REGION")))
            .build();

    public void baixarArquivo(String caminhoDestino) {

        GetObjectRequest requisicao = GetObjectRequest.builder()
                .bucket(bucket)
                .key(arquivo)
                .build();

        s3Client.getObject(requisicao, ResponseTransformer.toFile(Paths.get(caminhoDestino)));

    }

    public void fecharConexao() {
        s3Client.close();
    }

}

