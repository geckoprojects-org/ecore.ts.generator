/*
  Copyright (c) 2023 Contributors to the  Eclipse Foundation.
  This program and the accompanying materials are made
  available under the terms of the Eclipse Public License 2.0
  which is available at https://www.eclipse.org/legal/epl-2.0/
  SPDX-License-Identifier: EPL-2.0

  Contributors: Smart City Jena

*/

import {
    EAttribute, EClass,
    EcoreUtils,
    EObject,
    EPackage, EReference, EReferenceExt, EReferenceImpl,
    EResourceImpl,
    isEAttribute,
    isEClass,
    isEEnum,
    isEPackage,
    isEReference,
    URI
} from "./ecore/index.ts";
import fs from "fs";
import ejs from 'ejs';
import path from 'path';
import { mapEcoreTypeToTS } from './helpers';
// Parse command line arguments
function parseArgs() {
    const args = process.argv.slice(2);
    const options = {
        modelPath: './model/model.ecore',
        genPath: './output',
        factories: true,
        anopak:null,
        instances:false
    } as {modelPath:string,genPath:string,factories:boolean,anopak:null|string,instances:boolean};

    for (let i = 0; i < args.length; i++) {
        switch (args[i]) {
            case '--model-path':
            case '-m':
                options.modelPath = args[++i];
                break;
            case '--gen-path':
            case '-g':
                options.genPath = args[++i];
                break;
            case '--ano-pak':
            case '-a':
                options['anopak'] = args[++i];
                break;
            case '--no_factories':
                options.factories =false;
                break;

            case '--instances':
            case '-i':
                options['instances'] = true;
                break;
            case '--help':
            case '-h':
                console.log(`
TypeScript Model Generator

Usage: npm run dev [options]

Options:
  -m, --model-path <path>    Path to the Ecore model file (default: ./model/model.ecore)
  -g, --gen-path <path>      Path to the output directory (default: ./output)
  -- no_factories            Dont generate Factories   
  -a, --ano-pak<package>     import anaotations from seperate package
  -i, --instances            instanceate contained Referceces as default
  -h, --help                 Show this help message

Examples:
  npm run dev -- --model-path ./my-model.ecore --gen-path ./generated
  npm run dev -- -m ./models/example.ecore -g ./src/generated
                `);
                process.exit(0);
                break;
            default:
                console.error(`Unknown option: ${args[i]}`);
                process.exit(1);
        }
    }

    return options;
}

async function generateTypeScript() {
    const options = parseArgs();
    console.log(`Model Path: ${options.modelPath}`);
    console.log(`Generation Path: ${options.genPath}`);

    // Ensure output directory exists
    if (!fs.existsSync(options.genPath)) {
        fs.mkdirSync(options.genPath, { recursive: true });
    }

    let resource = new EResourceImpl();
    resource.eURI = new URI(options.modelPath);

    const data = fs.readFileSync(options.modelPath);
    resource.loadFromString(data.toString());

    for (const content of resource.eContents()) {
        if (isEPackage(content)) {
            // Generate classes and enums
            const classifiers = Array.from(content.eClassifiers);

            for (const classifier of classifiers) {
                if (isEClass(classifier)) {
                    try{
                        console.log((classifier as EClass).name);
                        //console.log((classifier as EClass).eTypeParameters.get(0).name);
                        if((classifier as EClass).name == 'TextSettings'){
                          let nameFeature = (classifier as EClass).getEStructuralFeatureFromName('text')
                          console.log("Main eClassifier isProxy:", nameFeature?.eGenericType?.eClassifier?.eIsProxy())
                          console.log("Main eClassifier name:", nameFeature?.eGenericType?.eClassifier?.name)
                          if (nameFeature?.eGenericType?.eClassifier?.eIsProxy()) {
                            let originalRef = (nameFeature.eGenericType.eClassifier as any).eProxyURI()?.toString()
                            console.log("Original reference string:", originalRef)
                          }
                          console.log("eTypeArguments size:", nameFeature?.eGenericType?.eTypeArguments?.size())
                          if (nameFeature?.eGenericType?.eTypeArguments?.size() > 0) {
                            let firstTypeArg = nameFeature.eGenericType.eTypeArguments.get(0)
                            console.log("TypeArg eClassifier isProxy:", firstTypeArg?.eClassifier?.eIsProxy())
                            console.log("TypeArg eClassifier name:", firstTypeArg?.eClassifier?.name)
                          }

                        }

                    }catch (err){
                        console.log(err);
                    }


                    // Check if this is an interface
                    const isInterface = (classifier as EClass).isInterface;
                    console.log(`${(classifier as EClass).name}: isInterface = ${isInterface}`);
                    const templateFile = isInterface
                        ? './templates/partials/interface-file.ejs'
                        : './templates/partials/class-file.ejs';

                    const output = await ejs.renderFile(templateFile, {
                        ePackage: content,
                        eClass: classifier,
                        anopak: options.anopak,
                        instances:options['instances'],
                        isEPackage,
                        isEClass,
                        isEEnum,
                        isEReference,
                        isEAttribute,
                        mapEcoreTypeToTS
                    });
                    fs.writeFileSync(path.join(options.genPath, `${classifier.name}.ts`), output);
                    console.log(`Generated: ${classifier.name}.ts`);
                } else if (isEEnum(classifier)) {
                    const output = await ejs.renderFile('./templates/partials/enum-file.ejs', {
                        eEnum: classifier,
                        isEEnum
                    });
                    fs.writeFileSync(path.join(options.genPath, `${classifier.name}.ts`), output);
                    console.log(`Generated: ${classifier.name}.ts`);
                }
            }

            if(options.factories){
                // Generate package file
                const packageOutput = await ejs.renderFile('./templates/partials/package-file.ejs', {
                    ePackage: content,
                    isEPackage,
                    isEClass,
                    isEEnum,
                    isEReference,
                    isEAttribute
                });
                fs.writeFileSync(path.join(options.genPath, `${content.name}.pak.ts`), packageOutput);
                console.log(`Generated: ${content.name}.pak.ts`);
            }
            // Generate model annotations
            if(!options.anopak){
                const annotations = await ejs.renderFile('./templates/partials/model-annotations.ejs', {});
                fs.writeFileSync(path.join(options.genPath, 'ModelAnnotations.ts'), annotations);
                console.log(`Generated: ModelAnnotations.ts`);
            }

        }
    }



    console.log('Generation completed successfully!');
}

generateTypeScript().catch(console.error);







