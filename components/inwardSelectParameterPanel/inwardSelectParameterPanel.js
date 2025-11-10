$(document).ready(function(){
    $("#selectParameters_selectAllParametersChkbox").on("change", function() {
        var isChecked = $(this).is(":checked");
        $(".selectParameters_selectParameterChkbox").prop("checked", isChecked);
    });
    $('#selectParameters_serviceSelectList').on('change', function() {
        let currentArray = $(this).val();
        if($(this).val() != null && $(this).val() != '') {
            var postUrl = JSUTIL.getUrl('/lb/services/service_parameters_multiple');
            JSUTIL.callAJAXPost(postUrl, JSON.stringify(currentArray), getServiceParameterCallback);
        }
    });
    $('#addSelectedParametersBtn').on('click', function(){
        let selectedParameterIds = [];
        var numberOfReadings = $('input[name="numberOfReadings"]').val() || 1; 
        var parametersData = [];
        
        $(".selectParameters_selectParameterChkbox:checked").each(function() {
            console.log(1)
            let parameterId = $(this).attr('name');
            let serviceId = $(this).data('service-id');
            let serviceName = $(this).data('service-name');
            let parameterName = $(this).data('parameter-name');
            
            currentSampleList.forEach(function(sample) {
                console.log(2)
                var parameterObj = {
                    labSample: { id: sample.id }, 
                    numberOfReadings: numberOfReadings,
                    sampleId: sample.sampleId, 
                    request: { id: currentRequestId },
                    parameter: { id: parameterId },
                    service: { 
                        id: serviceId
                    },
                };
                parametersData.push(parameterObj);
            });
        });
        
        console.log('Parameters Data:', parametersData);
        JSUTIL.callAJAXPost('/data/LabSampleRequestLineItem/create_multiple', JSON.stringify(parametersData), callbackAfterSelectParameters);
    });
    $('#parameterListTable').on('change', '.selectParameters_selectParameterChkbox', function() {
        var total = $(".selectParameters_selectParameterChkbox").length;
        console.log(total);
        var checked = $(".selectParameters_selectParameterChkbox:checked").length;
        console.log(checked);
        if (total === checked) {
            $("#selectParameters_selectAllParametersChkbox").prop("checked", true);
        } else {
            $("#selectParameters_selectAllParametersChkbox").prop("checked", false);
        }
    });
});
function callbackAfterSelectParameters(response){
    JSUTIL.startSpinner();
    console.log(response);
    location.reload();
}
function getServiceParameterCallback(response) {
    $("#parameterListTable").empty();
    var innerHtml = '';
    $.each(response, function(i, val) {
        innerHtml += '<tr><td style="width: 10%;"><div class="checkbox" style="margin-top:0px;margin-bottom:0px;">' +
            '<input class="selectParameters_selectParameterChkbox" type="checkbox" ' +
            'name="' + val.id + '" ' +
            'data-service-id="' + val.service.id + '" ' +
            'data-service-name="' + val.service.name + '" ' +
            'data-parameter-name="' + val.name + '">' +
            '<label></label></div></td>' +
            '<td>' + val.service.name + ' - ' + val.name + '</td>' +
            '<td>' + val.unit + '</td>' +
            '</tr>';
    });
    $("#parameterListTable").append(innerHtml);
    $('#selctAllCheckboxDiv').show();
}