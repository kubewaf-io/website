# The published Composer image is scratch and has no cp.
# This image copies libcomposer.so into the Envoy pod.
# composer-cp:0.13.0 matches the module version the operator is tested with.
FROM ghcr.io/tetratelabs/built-on-envoy/composer:0.13.0 AS src
FROM busybox:1.36
COPY --from=src /libcomposer.so /libcomposer.so
ENTRYPOINT ["cp", "/libcomposer.so", "/modules/libcomposer.so"]
